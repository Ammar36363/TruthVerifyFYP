from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

app_name = 'detector'

# DRF Router for API endpoints
router = DefaultRouter()
router.register(r'news-checks', views.NewsCheckViewSet, basename='newscheck')

urlpatterns = [
    # API endpoints
    path('api/', include(router.urls)),
    path('api/status/', views.api_status, name='api_status'),
    
    # Legacy template views (backward compatibility)
    path('', views.index, name='index'),
    path('result/<int:check_id>/', views.result, name='result'),
    path('about/', views.about, name='about'),
    path('api/check-news/', views.api_check_news, name='api_check_news'),
    path('debug/', views.debug_info, name='debug_info'),
]