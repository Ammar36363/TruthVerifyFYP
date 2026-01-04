import cv2
import os
import logging
try:
    from moviepy import VideoFileClip
except ImportError:
    from moviepy.editor import VideoFileClip
from . import audio
from . import image

logger = logging.getLogger(__name__)

def process_video(video_path, output_dir="temp_frames"):
    """
    Process video to extract information for fact-checking.
    Strategy:
    1. Extract Audio -> Transcribe (Speech)
    2. Extract Key Frames -> OCR (Visual Text)
    3. Return structured text for LLM Analysis
    """
    full_text_parts = []
    
    try:
        print(f"🎥 Processing Video: {os.path.basename(video_path)}...")
        
        # --- 1. Audio Processing ---
        audio_cleanup_needed = False
        try:
            # Use MoviePy to extract audio
            # Note: We re-open the clip just for audio and close it immediately to safely release file locks
            clip = VideoFileClip(video_path)
            if clip.audio:
                audio_path = f"{video_path}.mp3"
                print("   🔊 Extracting audio track...")
                
                # FIX: Remove 'verbose' argument which caused error in some moviepy versions
                # logger=None suppresses output in v1, logs to console in v2 if not handled
                try:
                    clip.audio.write_audiofile(audio_path, logger=None)
                except TypeError:
                     # Fallback for versions that don't support logger=None or have different sig
                    clip.audio.write_audiofile(audio_path)
                
                audio_cleanup_needed = True
                
                # CRITICAL: Close clip immediately after use to release file lock
                clip.close() 
                del clip # Explicitly delete detection to hint GC

                print("   📝 Transcribing audio...")
                audio_text = audio.transcribe_audio(audio_path)
                
                if audio_text and not audio_text.startswith("["):
                    print(f"   ✅ Audio Transcript: {audio_text[:50]}...")
                    full_text_parts.append(f"<<<AUDIO_CONTENT>>>\n{audio_text}")
                else:
                    print("   ⚠️ No intelligible speech found in audio.")
                
            else:
                print("   🔇 No audio track found.")
                clip.close()
                del clip

        except Exception as e:
            print(f"   ❌ Audio extraction failed: {e}")
            # Try to close clip in case of error if it exists
            try:
                if 'clip' in locals():
                    clip.close()
                    del clip
            except:
                pass

        # Cleanup audio file
        if audio_cleanup_needed and os.path.exists(audio_path):
            try:
                os.remove(audio_path)
            except Exception as e:
                print(f"Warning: Could not remove temp audio: {e}")

        # --- 2. Visual Processing (Frame Extraction) ---
        print("   🖼️ Extracting frames for text analysis...")
        if not os.path.exists(output_dir):
            os.makedirs(output_dir)

        # Use OpenCV for fast frame extraction
        cap = cv2.VideoCapture(video_path)
        fps = cap.get(cv2.CAP_PROP_FPS)
        if fps == 0: fps = 24 # Fallback
        
        frame_interval = int(fps * 2) # Extract 2 frame every  seconds
        
        extracted_texts = []
        frame_count = 0
        saved_count = 0
        
        MAX_FRAMES = 40
        processed_frames_count = 0

        while cap.isOpened() and processed_frames_count < MAX_FRAMES:
            ret, frame = cap.read()
            if not ret:
                break
                
            if frame_count % frame_interval == 0:
                print(f"   Processing keyframe {processed_frames_count + 1}/{MAX_FRAMES}...")
                
                # Resize frame for faster OCR (Max width 800px)
                height, width = frame.shape[:2]
                max_width = 800
                if width > max_width:
                    scale_ratio = max_width / width
                    new_height = int(height * scale_ratio)
                    frame = cv2.resize(frame, (max_width, new_height))

                frame_path = os.path.join(output_dir, f"frame_{saved_count}.jpg")
                cv2.imwrite(frame_path, frame)
                
                # OCR this frame
                text = image.extract_text(frame_path)
                
                # Simple cleaning and de-duplication
                if text and not text.startswith("["):
                    # Check if this text is significantly new (not just a slight shift of previous frame)
                    is_duplicate = False
                    for existing in extracted_texts[-3:]: # Check last 3 frames
                        # If 80% of words overlap, consider it duplicate (e.g. scrolling ticker)
                        set1 = set(text.split())
                        set2 = set(existing.split())
                        if len(set1.intersection(set2)) / max(len(set1), 1) > 0.8:
                            is_duplicate = True
                            break
                    
                    if not is_duplicate:
                        extracted_texts.append(text)
                
                # Cleanup frame immediately
                if os.path.exists(frame_path):
                    os.remove(frame_path)
                
                saved_count += 1
                processed_frames_count += 1
            
            frame_count += 1
            
        cap.release()
        # Explicitly delete cap
        del cap
        
        if extracted_texts:
            print(f"   ✅ Extracted text from {len(extracted_texts)} unique keyframes.")
            # Join with distinct separator for LLM to understand slides
            visual_block = "\n---\n".join(extracted_texts)
            full_text_parts.append(f"<<<VISUAL_CONTENT>>>\n{visual_block}")
        else:
            print("   ⚠️ No text found in video frames.")

        if not full_text_parts:
            return "[Error] Could not extract any verifiable information (audio or text) from this video."

        return "\n\n".join(full_text_parts)

    except Exception as e:
        logger.error(f"Video processing failed: {e}")
        return f"[Error] Video processing processing failed: {str(e)}"
