from django import forms

class NewsCheckForm(forms.Form):
    news_text = forms.CharField(
        widget=forms.Textarea(attrs={
            'class': 'form-control',
            'rows': 4,
            'placeholder': 'Paste news text, claim, or URL here...'
        }),
        required=False,
        label="Enter News / Claim"
    )
    # File Uploads
    image = forms.ImageField(
        required=False,
        label="Upload Image (e.g., Screenshot)",
        widget=forms.FileInput(attrs={'class': 'form-control'})
    )
    audio = forms.FileField(
        required=False,
        label="Upload Audio (mp3, wav)",
        widget=forms.FileInput(attrs={'class': 'form-control', 'accept': 'audio/*'})
    )
    video = forms.FileField(
        required=False,
        label="Upload Video (mp4, move)",
        widget=forms.FileInput(attrs={'class': 'form-control', 'accept': 'video/*'})
    )

    include_web_search = forms.BooleanField(
        required=False,
        initial=True,
        label="Include Deep Web Search"
    )

    def clean(self):
        cleaned_data = super().clean()
        # Ensure at least one input is provided
        if not any([
            cleaned_data.get('news_text'), 
            cleaned_data.get('image'),
            cleaned_data.get('audio'),
            cleaned_data.get('video')
        ]):
            raise forms.ValidationError("Please provide at least one input (Text, Image, Audio, or Video).")
        return cleaned_data