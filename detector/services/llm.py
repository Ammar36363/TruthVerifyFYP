import os
import warnings
import logging

# Suppress noisy logging from Google/GRPC libraries
os.environ["GRPC_VERBOSITY"] = "ERROR" 
os.environ["GLOG_minloglevel"] = "2" # 0=INFO, 1=WARNING, 2=ERROR

import google.generativeai as genai
import json
from .search import is_fact_check_source

def configure_gemini(api_key):
    """Initialize and return a Gemini model"""
    if not api_key:
        print("No Gemini API key found")
        return None
        
    try:
        genai.configure(api_key=api_key)
        
        # List of models to try in order of preference
        candidates = [
            'gemini-flash-latest',   # Latest alias (Working)
            'gemini-2.0-flash',      # New standard
            'gemini-2.0-flash-exp',  # Experimental fast
            'gemini-pro',            # Legacy
        ]
        
        model = None
        for model_name in candidates:
            try:
                print(f"Attempting to configure Gemini Model: {model_name}...")
                test_model = genai.GenerativeModel(model_name)
                # Test generation to ensure it actually works
                test_model.generate_content("test") 
                model = test_model
                print(f"Successfully initialized and verified: {model_name}")
                break
            except Exception as e:
                print(f"Failed to initialize {model_name}: {str(e)[:100]}")
        
        # Dynamic fallback
        if not model:
            print("All hardcoded candidates failed. Searching for ANY available model...")
            try:
                for m in genai.list_models():
                    if 'generateContent' in m.supported_generation_methods:
                        model_name = m.name
                        print(f"Attempting dynamic fallback: {model_name}...")
                        try:
                            test_model = genai.GenerativeModel(model_name)
                            test_model.generate_content("test")
                            model = test_model
                            print(f"Successfully initialized fallback model: {model_name}")
                            break
                        except Exception:
                            continue
            except Exception as e:
                print(f"Dynamic model listing failed: {e}")

        if not model:
            print("All Gemini model attempts failed. Please check API key and Plan.")
            
        return model
            
    except Exception as e:
        print(f"Gemini configuration failed: {e}")
        return None

def generate_smart_queries(model, text):
    """Use Gemini to generate optimized search queries from noisy text"""
    if not model:
        return None
    
    try:
        print("Generating smart queries with Gemini...")
        prompt = """
        Analyze this text, which may contain extracted speech (AUDIO_CONTENT) and text from video frames (VISUAL_CONTENT).
        
        1. **Context Handling**:
           - **<<<AUDIO_CONTENT>>>**: This is the spoken narrative. Treat it as the primary story.
           - **<<<VISUAL_CONTENT>>>**: These are text overlays/slides. They may contain headlines, broken sentences, or repetitions. Use them to identify names, dates, and specific claims.
        
        2. **Goal**: Identify the CORE CLAIM or MAIN NEWS EVENT. Combine info from audio and visual. unique details are key.
        3. **Ignore**: generic UI text ("Subscribe", "Follow"), duplicate lines, and navigational text.
        
        4. Generate 3 neutral, high-quality Google search queries to verify this event.
        
        INPUT TEXT:
        "{text}"
        
        Output JSON:
        {{
            "refined_claim": "The clean, core claim statement",
            "search_queries": ["query1", "query2", "query3"]
        }}
        """.format(text=text[:4000]) # Increased context limit for video transcripts
        
        # Use JSON mode
        generation_config = genai.types.GenerationConfig(
            response_mime_type="application/json"
        )
        
        response = model.generate_content(prompt, generation_config=generation_config)
        result = json.loads(response.text)
        
        print(f"Smart Queries Generated: {result.get('search_queries')}")
        return result
        
    except Exception as e:
        print(f"⚠️ Smart query generation failed: {e}")
        return None

def analyze_with_gemini(model, news_text, search_results=None):
    """Enhanced Gemini analysis with Serper search results"""
    if not model:
        print("🔍 Using enhanced analysis (Gemini not available)")
        return enhanced_analysis(news_text, search_results)
    
    try:
        # Build comprehensive context from search results
        search_context = ""
        if search_results:
            search_context = "\n\n🔍 **SEARCH RESULTS FOR VERIFICATION:**\n\n"
            fact_check_sources = [r for r in search_results if is_fact_check_source(r['url'])]
            news_sources = [r for r in search_results if not is_fact_check_source(r['url'])]
            
            if fact_check_sources:
                search_context += "**📰 Fact-Checking Sources:**\n"
                for i, result in enumerate(fact_check_sources[:3], 1):
                    search_context += f"{i}. **{result['source']}**: {result['title']}\n"
                    search_context += f"   {result['snippet']}\n\n"
            
            if news_sources:
                search_context += "**📢 News Sources:**\n"
                for i, result in enumerate(news_sources[:2], 1):
                    search_context += f"{i}. **{result['source']}**: {result['title']}\n"
                    search_context += f"   {result['snippet']}\n\n"

        import datetime
        current_date = datetime.datetime.now().strftime("%Y-%m-%d")

        prompt = f"""
        You are a Fact-Checking AI analyzing a claim as of TODAY: {current_date}. 
        
        CRITICAL INSTRUCTION: 
        Your internal knowledge cutoff may be in the past. You MUST prioritize the "CONTEXT FROM SEARCH RESULTS" over your internal training data. 
        If the search results from reliable sources (like BBC, Reuters, AP, etc.) confirm an event that you don't know about, ACCEPT IT AS TRUTH.
        
        CLAIM TO VERIFY: "{news_text}"

        CONTEXT FROM SEARCH RESULTS:
        {search_context if search_context else "No external verification sources available."}

        LOGIC RULES:
        1. **Search Result Supremacy**: 
           - If search results say "Event X happened" -> is_fake: false (Real News).
           - If search results say "Claim X is false/debunked" -> is_fake: true (Fake News).
           - If search results are debating/unclear -> is_fake: null (Uncertain).

        2. **Meta-Claims (Claims about news)**: If claim says "News about X is fake/hoax":
           - If search results confirm X happened -> The claim that it is "fake" is FALSE -> is_fake: true (Fake News).
           - If search results confirm X is a hoax -> The claim that it is "fake" is TRUE -> is_fake: false (Real News).

        ANALYZE THE EVIDENCE:
        - Does the search context support the claim?
        - Are there reputable sources confirming the event?
        - Ignore your internal likelihood if search results prove otherwise (e.g. "It's 2026 and X happened").

        Provide analysis using this exact JSON schema:
        {{
            "is_fake": boolean,
            "confidence_score": float (0.0-1.0),
            "reasons": ["reason1", "reason2"],
            "fact_check_notes": "detailed analysis string",
            "recommendations": ["step1", "step2"]
        }}
        """

        print("🤖 Sending request to Gemini AI...")
        
        # Use JSON mode for reliable parsing
        generation_config = genai.types.GenerationConfig(
            response_mime_type="application/json"
        )
        
        response = model.generate_content(
            prompt,
            generation_config=generation_config
        )
        
        response_text = response.text.strip()
        print(f"📄 Gemini response received: {response_text[:100]}...")
        
        analysis_result = json.loads(response_text)
        
        # Add comprehensive metadata
        analysis_result['sources_analyzed'] = len(search_results) if search_results else 0
        analysis_result['fact_check_sources'] = len([r for r in search_results if is_fact_check_source(r['url'])]) if search_results else 0
        analysis_result['news_sources'] = len([r for r in search_results if not is_fact_check_source(r['url'])]) if search_results else 0
        analysis_result['search_performed'] = bool(search_results)
        analysis_result['ai_analysis'] = True
        
        print("✅ Gemini analysis completed successfully!")
        return analysis_result
        
    except Exception as e:
        print(f"❌ Gemini analysis error: {e}")
        return enhanced_analysis(news_text, search_results)

def enhanced_analysis(news_text, search_results=None):
    """Enhanced analysis using search results when Gemini fails"""
    text_lower = news_text.lower()
    
    # Enhanced indicators - Removed common news words like 'died', 'dead' that caused false positives
    fake_indicators = [
        'fake', 'hoax', 'conspiracy', 'cover-up', 'plandemic',
        'they dont want you to know', 'mainstream media wont tell',
        'deep state', 'illuminati', 'new world order'
    ]
    
    real_indicators = [
        'according to study', 'research shows', 'official statement',
        'confirmed by', 'experts say', 'peer-reviewed', 'university research',
        'government report', 'press release', 'police report', 'authorities confirmed'
    ]
    
    fake_score = sum(2 for indicator in fake_indicators if indicator in text_lower)
    real_score = sum(2 for indicator in real_indicators if indicator in text_lower)
    
    # Analyze search results for additional context
    search_analysis = ""
    reliable_news_count = 0
    fact_check_count = 0
    contradictory_count = 0
    supporting_count = 0

    if search_results:
        fact_check_count = len([r for r in search_results if is_fact_check_source(r['url'])])
        reliable_news_count = len([r for r in search_results if not is_fact_check_source(r['url'])])
        
        # Words that imply the snippet is discussing a fake claim
        contradictory_count = len([r for r in search_results if any(word in r['title'].lower() for word in ['false', 'fake', 'hoax', 'misinformation', 'debunked'])])
        
        # Words that imply the snippet is verifying the event as true
        supporting_count = len([r for r in search_results if any(word in r['title'].lower() for word in ['true', 'accurate', 'confirmed', 'verified', 'report', 'statement', 'video', 'watch'])])
        
        search_analysis = f" Found {fact_check_count} fact-check sources and {reliable_news_count} reliable news reports. "
        if contradictory_count > supporting_count and fact_check_count > 0:
            search_analysis += "Search results suggest potential misinformation."
        elif supporting_count > contradictory_count:
            search_analysis += "Search results support claim credibility."
    
    # LOGIC FIX: Prioritize reliable sources over keyword matching
    if fact_check_count > 0:
        # Trusted Fact Checkers are the strongest signal
        if contradictory_count > 0:
            is_fake = True
            confidence = 0.95
            fake_score += 10 
        elif supporting_count > 0:
            is_fake = False
            confidence = 0.95
            real_score += 10
        else:
             # Ambiguous fact check presence
            is_fake = None 
            confidence = 0.6
    
    elif reliable_news_count >= 1:
        # If we have reliable news sources
        # Only consider it FAKE if a SIGNIFICANT portion of them use "fake/hoax" terms
        if contradictory_count > (reliable_news_count * 0.5): # More than 50% mention it's fake
            is_fake = True
            confidence = 0.85
            fake_score += 5
        else:
            # Majority treating it as news
            is_fake = False
            confidence = 0.85
            if reliable_news_count >= 3:
                 confidence = 0.95
            real_score += 10
    
    # Fallback to keyword analysis ONLY if search results are inconclusive
    elif fake_score > real_score:
        is_fake = True
        confidence = min(0.9, 0.6 + (fake_score * 0.1))
    elif real_score > fake_score:
        is_fake = False
        confidence = min(0.9, 0.6 + (real_score * 0.1))
    else:
        is_fake = None
        confidence = 0.5
    
    reasons = []
    if search_results:
         reasons.append(f"Analyzed {len(search_results)} external sources{search_analysis}")

    if is_fake is True:
         if fake_score > 0:
            reasons.append("Contains language patterns associated with misinformation")
         if contradictory_count > 0:
             reasons.append("External sources suggest this is misinformation")
    elif is_fake is False:
         if reliable_news_count > 0:
             reasons.append("Reported by multiple reliable news sources")
         if real_score > 0:
            reasons.append("Includes credible reference terminology")
    
    return {
        "is_fake": is_fake,
        "confidence_score": round(confidence, 2),
        "reasons": reasons,
        "fact_check_notes": "Enhanced analysis using pattern recognition and web search results.",
        "recommendations": [
            "Consult multiple reliable fact-checking websites",
            "Verify with official sources and statements",
            "Check dates and context of information"
        ],
        "sources_analyzed": len(search_results) if search_results else 0,
        "fact_check_sources": len([r for r in search_results if is_fact_check_source(r['url'])]) if search_results else 0,
        "search_performed": bool(search_results),
        "ai_analysis": False
    }
