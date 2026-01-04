import requests
import json
import logging
from urllib.parse import urlparse
import re

logger = logging.getLogger(__name__)

def clean_text(text):
    """Clean and normalize text"""
    if not text:
        return ""
    text = re.sub(r'\s+', ' ', text.strip())
    return text

def extract_domain(url):
    """Extract domain from URL"""
    try:
        domain = urlparse(url).netloc
        if domain.startswith('www.'):
            domain = domain[4:]
        return domain
    except:
        return "unknown"

def is_fact_check_source(url):
    """Check if source is dedicated fact-checking"""
    fact_check_domains = [
        'snopes.com', 'factcheck.org', 'politifact.com', 
        'reuters.com/fact-check', 'apnews.com/fact-checking',
        'afp.com/factcheck', 'boomlive.in/fact-check',
        'leadstories.com', 'newschecker.in', 'altnews.in', 
        'vishvasnews.com', 'thequint.com/news/webqoof', 
        'indiatoday.in/fact-check'
    ]
    
    domain = extract_domain(url).lower()
    return any(fc_domain in domain for fc_domain in fact_check_domains)

def is_reliable_source(url):
    """Check if source is reliable for fact-checking"""
    reliable_domains = [
        # Fact-checking organizations
        'snopes.com', 'factcheck.org', 'politifact.com', 'reuters.com',
        'apnews.com', 'bbc.com', 'bbc.co.uk', 'theguardian.com',
        'aljazeera.com', 'wsj.com', 'nytimes.com', 'washingtonpost.com',
        # Pakistani reliable sources
        'dawn.com', 'geo.tv', 'arynews.tv', 'tribune.com.pk',
        'thenews.com.pk', 'dunyanews.tv', 'samaa.tv',
        # Indian reliable sources
        'ndtv.com', 'indiatoday.in', 'timesofindia.indiatimes.com', 
        'hindustantimes.com', 'indianexpress.com', 'thehindu.com', 
        'news18.com', 'theprint.in', 'scroll.in', 'thequint.com',
        # Additional fact-checkers
        'leadstories.com', 'newschecker.in', 'boomlive.in',
        'afp.com', 'afpfactcheck.com', 'aap.com.au'
    ]
    
    domain = extract_domain(url).lower()
    return any(reliable_domain in domain for reliable_domain in reliable_domains)

def calculate_relevance(item, query):
    """Calculate relevance score for search results"""
    query_words = set(query.lower().split())
    title = item.get('title', '').lower()
    snippet = item.get('snippet', '').lower()
    
    content = f"{title} {snippet}"
    
    # Exact matches
    exact_matches = sum(1 for word in query_words if word in content)
    
    # Title matches are more important
    title_matches = sum(2 for word in query_words if word in title)
    
    # Fact-checking bonus
    fact_check_bonus = 3 if is_fact_check_source(item.get('link', '')) else 0
    
    return exact_matches + title_matches + fact_check_bonus

def remove_duplicates(results):
    """Remove duplicate results"""
    seen_urls = set()
    unique_results = []
    
    for result in results:
        url_key = result['url'].split('?')[0].split('#')[0]
        if url_key not in seen_urls:
            seen_urls.add(url_key)
            unique_results.append(result)
            
    return unique_results

def get_fallback_results(query):
    """Provide fallback results when Serper API fails"""
    return [
        {
            'title': f"Fact-Checking Required: {query}",
            'snippet': "Configure Serper API for real-time fact-checking results from reliable sources.",
            'url': 'https://serper.dev/',
            'source': 'setup-guide',
            'type': 'fallback'
        }
    ]

def search_with_serper(query, api_key):
    """High-accuracy search using Serper API"""
    if not api_key:
        print("❌ Serper API key not configured")
        return get_fallback_results(query)
    
    try:
        url = "https://google.serper.dev/search"
        payload = json.dumps({
            "q": query,
            "num": 15,
            "gl": "us",
            "hl": "en",
            "autocorrect": True
        })
        
        headers = {
            'X-API-KEY': api_key,
            'Content-Type': 'application/json'
        }
        
        print(f"🔍 Serper API searching: {query}")
        response = requests.post(url, headers=headers, data=payload, timeout=20)
        response.raise_for_status()
        
        data = response.json()
        results = []
        
        # Process organic results with enhanced filtering
        if 'organic' in data:
            for item in data['organic']:
                if is_reliable_source(item.get('link', '')):
                    results.append({
                        'title': clean_text(item.get('title', '')),
                        'snippet': clean_text(item.get('snippet', '')),
                        'url': item.get('link', ''),
                        'source': extract_domain(item.get('link', '')),
                        'type': 'organic',
                        'relevance_score': calculate_relevance(item, query)
                    })
        
        # Process news results
        if 'news' in data:
            for item in data['news']:
                if is_reliable_source(item.get('link', '')):
                    results.append({
                        'title': clean_text(item.get('title', '')),
                        'snippet': clean_text(item.get('snippet', '')),
                        'url': item.get('link', ''),
                        'source': extract_domain(item.get('link', '')),
                        'type': 'news',
                        'relevance_score': calculate_relevance(item, query)
                    })
        
        # Sort by relevance and remove duplicates
        results.sort(key=lambda x: x['relevance_score'], reverse=True)
        unique_results = remove_duplicates(results)
        
        print(f"✅ Serper API found {len(unique_results)} relevant results")
        return unique_results[:10]
        
    except Exception as e:
        logger.error(f"Serper API search failed: {e}")
        return get_fallback_results(query)
