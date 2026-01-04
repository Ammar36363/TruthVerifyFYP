from django.shortcuts import render, redirect
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
import os

from .forms import NewsCheckForm
from .services import FakeNewsDetector
from .models import NewsCheck
import json

def save_temp_file(uploaded_file):
    """Save uploaded file temporarily to disk and return path"""
    temp_dir = 'temp_uploads'
    if not os.path.exists(temp_dir):
        os.makedirs(temp_dir)
    
    file_path = os.path.join(temp_dir, uploaded_file.name)
    
    # Write file chunks
    with open(file_path, 'wb+') as destination:
        for chunk in uploaded_file.chunks():
            destination.write(chunk)
            
    return file_path

def index(request):
    if request.method == 'POST':
        form = NewsCheckForm(request.POST, request.FILES)
        if form.is_valid():
            news_text = form.cleaned_data.get('news_text', '')
            include_web_search = form.cleaned_data['include_web_search']
            
            # File inputs
            image_file = request.FILES.get('image')
            audio_file = request.FILES.get('audio')
            video_file = request.FILES.get('video')
            
            # Initialize detector
            detector = FakeNewsDetector()
            
            extracted_info = []

            # 1. Image Processing
            if image_file:
                # Pillow can open directly from file-like object, but tesseract might need path/image obj
                # Our service accepts file path OR image object? Let's check image.py
                # image.py opens with Image.open(image_file). This works with InMemoryUploadedFile!
                # So no need to save to disk for Image.
                try:
                    text_from_image = detector.extract_text_from_image(image_file)
                    extracted_info.append(f"[Image Extracted]: {text_from_image}")
                except Exception as e:
                    extracted_info.append(f"[Image Error]: {e}")

            # 2. Audio Processing
            if audio_file:
                # Audio service needs path for pydub/conversion
                temp_path = save_temp_file(audio_file)
                try:
                    text_from_audio = detector.extract_text_from_audio(temp_path)
                    extracted_info.append(f"[Audio Transcript]: {text_from_audio}")
                except Exception as e:
                    extracted_info.append(f"[Audio Error]: {e}")
                finally:
                    # Cleanup
                    if os.path.exists(temp_path):
                        try:
                            os.remove(temp_path)
                        except Exception as e:
                             print(f"Warning: Could not remove temp audio: {e}")


            # 3. Video Processing
            if video_file:
                # Video service needs path
                temp_path = save_temp_file(video_file)
                try:
                    # Video processing might take time, logic handles frames+audio
                    text_from_video = detector.extract_text_from_video(temp_path)
                    extracted_info.append(f"[Video Analysis]: {text_from_video}")
                except Exception as e:
                    extracted_info.append(f"[Video Error]: {e}")
                finally:
                    if os.path.exists(temp_path):
                        try:
                           os.remove(temp_path)
                        except Exception as e:
                           print(f"Warning: Could not remove temp video: {e}")


            # Combine all text
            if extracted_info:
                full_extracted_text = "\n\n".join(extracted_info)
                if news_text:
                    news_text = f"{news_text}\n\n--- Extracted Content ---\n{full_extracted_text}"
                else:
                    news_text = full_extracted_text
            
            if not news_text.strip():
                news_text = "[Error] No verifyable content found in inputs."

            # Perform Check
            result = detector.check_news(news_text, include_web_search)
            
            # Save to database
            news_check = NewsCheck(
                news_text=news_text,
                is_fake=result['analysis'].get('is_fake'),
                confidence_score=result['analysis'].get('confidence_score', 0),
                fact_check_details=result['analysis'],
                sources_checked=result['sources_checked']
            )
            news_check.save()
            
            return render(request, 'detector/result.html', {
                'result': result,
                'news_check_id': news_check.id,
                'form': form
            })
    else:
        form = NewsCheckForm()
    
    return render(request, 'detector/index.html', {'form': form})

def result(request, check_id):
    try:
        news_check = NewsCheck.objects.get(id=check_id)
        result = {
            'analysis': news_check.fact_check_details,
            'sources_checked': news_check.sources_checked,
            'news_preview': news_check.news_text[:1000] + '...' if len(news_check.news_text) > 1000 else news_check.news_text,
            'full_text': news_check.news_text
        }
        return render(request, 'detector/result.html', {'result': result, 'news_check_id': check_id})
    except NewsCheck.DoesNotExist:
        return redirect('index')

def about(request):
    return render(request, 'detector/about.html')

@csrf_exempt
def api_check_news(request):
    """API endpoint for external integrations"""
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            news_text = data.get('news_text', '')
            include_web_search = data.get('include_web_search', True)
            
            detector = FakeNewsDetector()
            result = detector.check_news(news_text, include_web_search)
            
            return JsonResponse({
                'status': 'success',
                'result': result
            })
        except Exception as e:
            return JsonResponse({
                'status': 'error',
                'message': str(e)
            }, status=400)
    
    return JsonResponse({'status': 'error', 'message': 'Only POST method allowed'}, status=405)

def debug_info(request):
    """Debug page to check API key status"""
    from django.conf import settings
    # Re-import to ensure fresh check
    import os
    from dotenv import load_dotenv
    
    load_dotenv()
    
    debug_info = {
        'settings_gemini_key': getattr(settings, 'GEMINI_API_KEY', 'Not found'),
        'env_gemini_key': os.getenv('GEMINI_API_KEY', 'Not found'),
        'settings_secret_key': getattr(settings, 'SECRET_KEY', 'Not found')[:20] + '...',
        'env_secret_key': os.getenv('DJANGO_SECRET_KEY', 'Not found')[:20] + '...',
    }
    
    # Test the detector
    from .services import FakeNewsDetector
    detector = FakeNewsDetector()
    
    return render(request, 'detector/debug.html', {
        'debug_info': debug_info,
        'detector_has_key': bool(detector.gemini_api_key),
        'detector_key_preview': detector.gemini_api_key[:20] + '...' if detector.gemini_api_key else 'None'
    })