"""
URL configuration for the vetbridge project.

Each app keeps its own urls.py and they all get included here.
"""

from django.urls import include, path

urlpatterns = [
    path('api/auth/', include('accounts.urls')),
    path('api/events/', include('events.urls')),
]
