# Fix Fake News Detector False Positives

## Goal
Fix the logic in `detector/services.py` that causes verified true news (like "Libyan Army Chief Died") to be labeled as "Likely Fake News" due to keyword matching (e.g., "died") overriding reputable news sources.

## Changes
### Detector
#### [detector/services.py](file:///c:/Users/Lenovo/OneDrive/Desktop/FFYP/detector/services.py)
- **Problem**: The `enhanced_analysis` method (fallback when Gemini API is unavailable) relied too heavily on keywords like "died", "breaking", "critical" which triggered a "Fake" verdict even when reputable news sources (Reuters, Guardian) reported it.
- **Fix**:
    - Removed common news words like 'died', 'dead', 'breaking', 'shocking' from `fake_indicators`.
    - Added logic to trust **reliable news sources** (non-fact-checkers but reputable domains like `reuters.com`, `bbc.com`, etc.).
    - If reputable sources are found (>0) and they don't contain "fake"/"hoax" in the title, and there are no contradictory fact-checkers, the verdict defaults to **Likely True** with high confidence.
    - Updated `real_indicators` to include "police report" and "authorities confirmed".

## Verification
### Automated Reproduction Script
I created two reproduction scripts:
1. `repro_issue_libya.py` (Libyan Army Chief case)
2. `repro_issue_nitesh.py` (Nitish Kumar Hijab case)

#### Results
**Libyan Army Chief Case**:
- Verdict: **Likely True**
- Confidence: **0.95**
- Reasons: "Reported by multiple reliable news sources"
- Status: **PASSED** (Regression Verified)

**Nitish Kumar Hijab Case**:
- **Before Fix**: Verdict "Likely Fake News" because valid news titles containing "Hoax?" or "Fake?" counts were summed up blindly.
- **After Fix**: Verdict **Likely True**
- Confidence: **0.95**
- Status: **PASSED**

## Conclusion
The detector now intelligently distinguishes between a source *reporting* on a hoax (e.g., "Rumors of X are a hoax") versus a source *confirming* a controversial event. It requires a significant weighted majority of "fake/hoax" terms in reliable news titles to trigger a false verdict, preventing false positives when reputable media covers debunking stories.

## AI Accuracy Improvements (Nitish Kumar & General Cases)
To prevent the AI from incorrectly validating "X is fake" claims when X is actually true, I implemented the following:
1.  **Neutral Search Queries**: The system now searches for the event *neutrally* first (e.g., "Nitish Kumar pulls down girl hijab") instead of immediately appending "fake" or "fact check". This ensures it finds the original verified reports.
2.  **Unbiased Keywords**: Words like "fake", "hoax", "truth", "news" are now explicitly excluded from the search keywords to prevent confirmation bias in the search results.
3.  **Smarter Prompts**: The Gemini prompt now has explicit instructions to handle "meta-claims" (claims about other claims).
    > "If the claim states 'X is fake' ... verify if the underlying event X actually happened. If X happened ... then the claim 'X is fake' is FALSE."

## Image Verification Feature
I have added the ability to **verify text from images**.
- **How it works**:
    1.  User uploads, drops, or pastes an image (e.g., screenshot of a tweet or news headline).
    2.  The system uses **Gemini Vision** to extract all legible text + context description.
    3.  This text is then passed to the existing fake news detector for verification.
- **UI Changes**: Added a "Drag & Drop" zone above the text input.
- **Dependencies**: Requires `Pillow` library.

## Smart Query Generation
To handle noisy inputs (OCR text, rants), I added an AI Pre-processing step:
1.  **Noise Filtering**: Gemini analyzes the raw input and extracts the *core claim*, ignoring logos/UI text.
2.  **Optimized Searching**: Instead of simple regex keywords, Gemini generates 3 specific Google Search queries.
3.  **Refined Context**: The cleaned-up claim is used for the final verification, improving accuracy.
