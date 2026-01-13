from rest_framework import serializers
from .models import NewsCheck


class NewsCheckSerializer(serializers.ModelSerializer):
    """Serializer for NewsCheck model"""
    
    class Meta:
        model = NewsCheck
        fields = [
            'id',
            'news_text',
            'is_fake',
            'confidence_score',
            'fact_check_details',
            'sources_checked',
            'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class NewsCheckCreateSerializer(serializers.Serializer):
    """Serializer for creating new news check with file uploads"""
    
    news_text = serializers.CharField(
        required=False,
        allow_blank=True,
        help_text="News text, claim, or URL to verify"
    )
    
    image = serializers.ImageField(
        required=False,
        allow_null=True,
        help_text="Image file for OCR text extraction"
    )
    
    audio = serializers.FileField(
        required=False,
        allow_null=True,
        help_text="Audio file for speech-to-text transcription"
    )
    
    video = serializers.FileField(
        required=False,
        allow_null=True,
        help_text="Video file for multimodal analysis"
    )
    
    include_web_search = serializers.BooleanField(
        default=True,
        help_text="Enable deep web search for fact-checking"
    )
    
    def validate(self, data):
        """Ensure at least one input is provided"""
        if not any([
            data.get('news_text'),
            data.get('image'),
            data.get('audio'),
            data.get('video')
        ]):
            raise serializers.ValidationError(
                "Please provide at least one input (text, image, audio, or video)."
            )
        return data


class NewsCheckResultSerializer(serializers.Serializer):
    """Serializer for analysis results response"""
    
    id = serializers.IntegerField(read_only=True)
    analysis = serializers.DictField()
    keywords = serializers.ListField(child=serializers.CharField())
    sources_checked = serializers.ListField(child=serializers.DictField())
    news_preview = serializers.CharField()
    full_text = serializers.CharField()
