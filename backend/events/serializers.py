from rest_framework import serializers

from .models import Event


class EventSerializer(serializers.ModelSerializer):
    class Meta:
        model = Event
        fields = ['id', 'title', 'date', 'notes', 'created_at']
        # the user is taken from the request, not from the form
        read_only_fields = ['id', 'created_at']
