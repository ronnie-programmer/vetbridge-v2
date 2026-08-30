from rest_framework.viewsets import ModelViewSet

from .models import Event
from .serializers import EventSerializer


class EventViewSet(ModelViewSet):
    """Handles list / create / update / delete for events.

    A ModelViewSet gives us all five endpoints for free, we just have to say
    which events belong to the person asking.
    """

    serializer_class = EventSerializer

    # TODO: add pagination, right now this sends back every event at once

    def get_queryset(self):
        # only ever return the logged in user's own events, otherwise people
        # could read each other's calendars
        return Event.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        # attach the logged in user to the new event
        serializer.save(user=self.request.user)
