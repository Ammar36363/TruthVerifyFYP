from django.shortcuts import render, redirect
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from rest_framework import viewsets, status
from rest_framework.decorators import api_view, action
from rest_framework.response import Response
import os

from .forms import NewsCheckForm
from .services import FakeNewsDetector
from .models import NewsCheck
from .serializers import (
    NewsCheckSerializer,
    NewsCheckCreateSerializer,
    NewsCheckResultSerializer
)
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


# ===== REST API VIEWS =====

class NewsCheckViewSet(viewsets.ModelViewSet):
    """
    API ViewSet for NewsCheck operations
    
    list: Get all news checks
    retrieve: Get specific news check by ID
    create: Submit new content for verification
    """
    queryset = NewsCheck.objects.all().order_by('-created_at')
    serializer_class = NewsCheckSerializer
    
    def get_serializer_class(self):
        if self.action == 'create':
            return NewsCheckCreateSerializer
        return NewsCheckSerializer
    
    def create(self, request, *args, **kwargs):
        """Handle news verification with file uploads"""
        serializer = NewsCheckCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        data = serializer.validated_data
        news_text = data.get('news_text', '')
        include_web_search = data.get('include_web_search', True)
        
        # File inputs
        image_file = request.FILES.get('image')
        audio_file = request.FILES.get('audio')
        video_file = request.FILES.get('video')
        
        # Initialize detector
        detector = FakeNewsDetector()
        
        extracted_info = []

        # 1. Image Processing
        if image_file:
            try:
                text_from_image = detector.extract_text_from_image(image_file)
                extracted_info.append(f"[Image Extracted]: {text_from_image}")
            except Exception as e:
                extracted_info.append(f"[Image Error]: {str(e)}")

        # 2. Audio Processing
        if audio_file:
            temp_path = save_temp_file(audio_file)
            try:
                text_from_audio = detector.extract_text_from_audio(temp_path)
                extracted_info.append(f"[Audio Transcript]: {text_from_audio}")
            except Exception as e:
                extracted_info.append(f"[Audio Error]: {str(e)}")
            finally:
                if os.path.exists(temp_path):
                    try:
                        os.remove(temp_path)
                    except Exception:
                        pass

        # 3. Video Processing
        if video_file:
            temp_path = save_temp_file(video_file)
            try:
                text_from_video = detector.extract_text_from_video(temp_path)
                extracted_info.append(f"[Video Analysis]: {text_from_video}")
            except Exception as e:
                extracted_info.append(f"[Video Error]: {str(e)}")
            finally:
                if os.path.exists(temp_path):
                    try:
                        os.remove(temp_path)
                    except Exception:
                        pass

        # Combine all text
        if extracted_info:
            full_extracted_text = "\n\n".join(extracted_info)
            if news_text:
                news_text = f"{news_text}\n\n--- Extracted Content ---\n{full_extracted_text}"
            else:
                news_text = full_extracted_text
        
        if not news_text.strip():
            return Response(
                {'error': 'No verifiable content found in inputs.'},
                status=status.HTTP_400_BAD_REQUEST
            )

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
        
        # Add ID to result
        result['id'] = news_check.id
        
        return Response(result, status=status.HTTP_201_CREATED)


@api_view(['GET'])
def api_status(request):
    """API health check endpoint"""
    return Response({
        'status': 'online',
        'service': 'Truth Verify API',
        'version': '1.0'
    })


# ===== LEGACY TEMPLATE VIEWS (Keep for backward compatibility) =====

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
                try:
                    text_from_image = detector.extract_text_from_image(image_file)
                    extracted_info.append(f"[Image Extracted]: {text_from_image}")
                except Exception as e:
                    extracted_info.append(f"[Image Error]: {e}")

            # 2. Audio Processing
            if audio_file:
                temp_path = save_temp_file(audio_file)
                try:
                    text_from_audio = detector.extract_text_from_audio(temp_path)
                    extracted_info.append(f"[Audio Transcript]: {text_from_audio}")
                except Exception as e:
                    extracted_info.append(f"[Audio Error]: {e}")
                finally:
                    if os.path.exists(temp_path):
                        try:
                            os.remove(temp_path)
                        except Exception as e:
                             print(f"Warning: Could not remove temp audio: {e}")


            # 3. Video Processing
            if video_file:
                temp_path = save_temp_file(video_file)
                try:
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
    """API endpoint for external integrations (Supports Multipart File Uploads)"""
    if request.method == 'POST':
        try:
            # Handle Multipart/Form-Data (Files + Text)
            news_text = request.POST.get('news_text', '')
            include_web_search = request.POST.get('include_web_search', 'true').lower() == 'true'
            
            # File inputs
            image_file = request.FILES.get('image')
            audio_file = request.FILES.get('audio')
            video_file = request.FILES.get('video')
            
            # Initialize detector
            detector = FakeNewsDetector()
            
            extracted_info = []

            # 1. Image Processing
            if image_file:
                try:
                    text_from_image = detector.extract_text_from_image(image_file)
                    extracted_info.append(f"[Image Extracted]: {text_from_image}")
                except Exception as e:
                    extracted_info.append(f"[Image Error]: {str(e)}")

            # 2. Audio Processing
            if audio_file:
                temp_path = save_temp_file(audio_file)
                try:
                    text_from_audio = detector.extract_text_from_audio(temp_path)
                    extracted_info.append(f"[Audio Transcript]: {text_from_audio}")
                except Exception as e:
                    extracted_info.append(f"[Audio Error]: {str(e)}")
                finally:
                    if os.path.exists(temp_path):
                        try:
                            os.remove(temp_path)
                        except Exception:
                            pass

            # 3. Video Processing
            if video_file:
                temp_path = save_temp_file(video_file)
                try:
                    text_from_video = detector.extract_text_from_video(temp_path)
                    extracted_info.append(f"[Video Analysis]: {text_from_video}")
                except Exception as e:
                    extracted_info.append(f"[Video Error]: {str(e)}")
                finally:
                    if os.path.exists(temp_path):
                        try:
                            os.remove(temp_path)
                        except Exception:
                            pass

            # Combine all text
            if extracted_info:
                full_extracted_text = "\n\n".join(extracted_info)
                if news_text:
                    news_text = f"{news_text}\n\n--- Extracted Content ---\n{full_extracted_text}"
                else:
                    news_text = full_extracted_text
            
            if not news_text.strip():
                return JsonResponse({
                    'status': 'error',
                    'message': 'No verifiable content found in inputs.'
                }, status=400)

            # Perform Check
            result = detector.check_news(news_text, include_web_search)
            
            # Save to database (optional for API, but good for history)
            news_check = NewsCheck(
                news_text=news_text,
                is_fake=result['analysis'].get('is_fake'),
                confidence_score=result['analysis'].get('confidence_score', 0),
                fact_check_details=result['analysis'],
                sources_checked=result['sources_checked']
            )
            news_check.save()
            
            # Add ID to result
            result['id'] = news_check.id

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