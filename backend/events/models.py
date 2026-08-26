from django.conf import settings
from django.db import models


class Event(models.Model):
    """One thing on the separation checklist, e.g. a TAP class or a VA appointment."""

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='events',
    )
    title = models.CharField(max_length=200)
    date = models.DateField()
    notes = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        # soonest first so the calendar page does not have to sort
        ordering = ['date']

    def __str__(self):
        return self.title + ' (' + str(self.date) + ')'
