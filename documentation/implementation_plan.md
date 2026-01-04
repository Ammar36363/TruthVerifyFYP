# Improve AI Verdict Accuracy

## Goal
Improve the accuracy of the fake news detector when handling complex claims (e.g., "News X is fake") and ensuring it doesn't blindly trust partial search results or biased queries.

## User Review Required
> [!IMPORTANT]
> The AI was previously searching for "X fake verification", leading to confirmation bias. The new logic will perform a **Neutral Search** (just "X") first to establish ground truth before looking for fact checks.

## Proposed Changes
### Detector
#### [MODIFY] [detector/services.py](file:///c:/Users/Lenovo/OneDrive/Desktop/FFYP/detector/services.py)
- **Refine `extract_keywords`**: Exclude "meta" words like `fake`, `news`, `hoax`, `truth`, `misleading`, `report` from the main keyword list. These should not be part of the *topic* search.
- **Update `check_news`**: 
    - Add a **Neutral Search Query**: Search for just the keywords combined (e.g., "Nitish Kumar pulls down girl hijab"). This is critical for finding the original reporting.
    - Reduce reliance on "fact check" suffixes if the neutral search yields high-confidence news results.
- **Update `analyze_with_gemini`**:
    - Improve the system prompt to explicitly handle "Claim about a Claim" scenarios.
    - Instruct Gemini to verify the *underlying event* first.
    - Add instruction: "If the claim says 'X is fake', but search results show 'X happened', then the claim is FALSE."

## Verification Plan
### Manual Verification
- Since I cannot run the AI locally without keys, the user must verify the fix using the live application.
- I will create a test script `check_search_logic.py` to verify that the generated search queries are now neutral and unbiased.
