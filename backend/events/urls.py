from rest_framework.routers import DefaultRouter

from .views import EventViewSet

router = DefaultRouter()
router.register('', EventViewSet, basename='event')

# the router builds /api/events/ and /api/events/<id>/ for us
urlpatterns = router.urls
