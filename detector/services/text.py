import re
from collections import Counter

def extract_keywords(text):
    """Extract important keywords (FallBack Method)"""
    common_words = {
        'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 
        'for', 'of', 'with', 'by', 'as', 'is', 'was', 'were', 'be', 'been',
        'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could',
        'should', 'may', 'might', 'must', 'can', 'this', 'that', 'these', 'those',
        # Bias-introducing words to exclude from search queries
        'fake', 'real', 'true', 'truth', 'hoax', 'news', 'report', 'video',
        'viral', 'claim', 'claims', 'fact', 'check', 'verification', 'misleading',
        'false', 'debunked', 'rumor', 'rumour', 'confirmed', 'official'
    }
    
    words = re.findall(r'\b[a-zA-Z]{4,}\b', text.lower())
    keywords = [word for word in words if word not in common_words]
    
    word_freq = Counter(keywords)
    return [word for word, freq in word_freq.most_common(8)]
