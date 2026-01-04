import os
import logging
from faster_whisper import WhisperModel
import imageio_ffmpeg

logger = logging.getLogger(__name__)

def transcribe_audio(audio_file_path):
    """
    Transcribe audio file to text using faster-whisper.
    """
    try:
        # 1. Configure FFmpeg Path
        # faster-whisper (and underlying libraries) need ffmpeg in the system PATH.
        # We explicitly add the path found in the venv by imageio_ffmpeg.
        ffmpeg_path = imageio_ffmpeg.get_ffmpeg_exe()
        ffmpeg_dir = os.path.dirname(ffmpeg_path)
        
        # Add to PATH if not present
        if ffmpeg_dir not in os.environ["PATH"]:
            print(f"🔧 Adding FFmpeg to PATH: {ffmpeg_dir}")
            os.environ["PATH"] += os.pathsep + ffmpeg_dir

        print("🚀 Loading Whisper Model (base)...")
        # Run on CPU with INT8 quantization for broad compatibility and speed
        model = WhisperModel("base", device="cpu", compute_type="int8")

        print(f"🎤 Transcribing: {os.path.basename(audio_file_path)}...")
        segments, info = model.transcribe(audio_file_path, beam_size=5)

        print(f"   Detected language: '{info.language}' with probability {info.language_probability:.2f}")

        # Collect text from segments
        transcribed_text = ""
        for segment in segments:
            transcribed_text += segment.text + " "
        
        return transcribed_text.strip()

    except Exception as e:
        logger.error(f"Audio transcription failed: {e}")
        return f"[Error] Audio processing failed: {str(e)}"
