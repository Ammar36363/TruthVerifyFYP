import os
import logging
from django.conf import settings
from dotenv import load_dotenv

# Import split services
from . import llm
from . import search
from . import text
from . import image
from . import audio
from . import video

logger = logging.getLogger(__name__)

class FakeNewsDetector:
    def __init__(self):
        # Load environment variables checks
        load_dotenv()
        
        # Get API keys safely
        self.gemini_api_key = (
            getattr(settings, 'GEMINI_API_KEY', None) or 
            os.getenv('GEMINI_API_KEY')
        )
        
        self.serper_api_key = (
            getattr(settings, 'SERPER_API_KEY', None) or 
            os.getenv('SERPER_API_KEY')
        )
        
        print("Initializing Fake News Detector...")
        print(f"Gemini API: {'CONFIGURED' if self.gemini_api_key else 'NOT CONFIGURED'}")
        print(f"Serper API: {'CONFIGURED' if self.serper_api_key else 'NOT CONFIGURED'}")
        
        # Initialize Gemini Model
        self.model = llm.configure_gemini(self.gemini_api_key)

    def extract_text_from_image(self, image_file):
        """Delegate to Image Service"""
        print("🖼️  Extracting text from image using local OCR...")
        return image.extract_text(image_file)

    def extract_text_from_audio(self, audio_file):
        """Delegate to Audio Service"""
        print("🎤  Extracting text from audio...")
        # If input is already a path, use it. If it's a Django InMemoryUploadedFile, we might need to save it temp.
        # Ideally, views should handle saving to temp, but we can check here.
        return audio.transcribe_audio(audio_file)

    def extract_text_from_video(self, video_file):
        """Delegate to Video Service"""
        print("🎥  Extracting content from video...")
        return video.process_video(video_file)

    def check_news(self, news_text, include_web_search=True):
        """Main method with high-accuracy Serper API search"""
        print(f"\nANALYZING: {news_text[:100]}...")
        original_text = news_text # Preserve original for display
        
        # Default fallback
        keywords = text.extract_keywords(news_text)
        smart_data = None
        
        # Try Smart Query Generation first
        if self.model:
            smart_data = llm.generate_smart_queries(self.model, news_text)
        
        search_results = []
        if include_web_search and self.serper_api_key:
            print("🌐 Performing high-accuracy web search with Serper API...")
            
            search_queries = []
            
            if smart_data:
                # Use Smart Queries
                print(f"🧠 Using AI-generated queries for better accuracy")
                search_queries = smart_data.get('search_queries', [])
                # Update news text to the refined claim for better final analysis
                if smart_data.get('refined_claim'):
                    print(f"✨ Refined Claim: {smart_data['refined_claim']}")
                    news_text = smart_data['refined_claim']
            else:
                # Fallback to keyword-based queries
                print(f"🔑 Using keyword-based queries: {keywords}")
                search_queries = [
                    f"{' '.join(keywords)}", 
                    f"{' '.join(keywords)} fact check",
                    f"{' '.join(keywords)} verification"
                ]
            
            # Try multiple queries for comprehensive coverage
            for query in search_queries:
                if len(search_results) < 8:
                    results = search.search_with_serper(query, self.serper_api_key)
                    search_results.extend(results)
                    search_results = search.remove_duplicates(search_results)
            
            # Log results summary
            if search_results:
                fact_check_count = len([r for r in search_results if search.is_fact_check_source(r['url'])])
                news_count = len([r for r in search_results if not search.is_fact_check_source(r['url'])])
                
                print(f"📊 Search Results: {fact_check_count} fact-check sources, {news_count} news sources")
                
                # Show top sources
                for result in search_results[:3]:
                    source_type = "🔍 FACT-CHECK" if search.is_fact_check_source(result['url']) else "📰 NEWS"
                    print(f"   {source_type}: {result['source']} - {result['title'][:60]}...")
        
        # Use appropriate analysis method
        if self.model:
            print("🤖 Analyzing with Gemini AI...")
            # Pass the refined news_text here!
            analysis_result = llm.analyze_with_gemini(self.model, news_text, search_results)
        else:
            print("⚡ Using enhanced analysis")
            analysis_result = llm.enhanced_analysis(news_text, search_results)
            
        # Inject Smart Queries into analysis result for frontend display/storage
        if smart_data:
            analysis_result['smart_queries'] = smart_data.get('search_queries', [])

        
        return {
            'analysis': analysis_result,
            'keywords': keywords,
            'sources_checked': search_results,
            'news_preview': news_text[:1000] + '...' if len(news_text) > 1000 else news_text,
            'full_text': original_text
        }
