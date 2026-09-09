from rest_framework.test import APIClient, APITestCase

from accounts.models import User


class EventsTests(APITestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            email='me@example.com',
            password='testpassword123',
            is_active=True,
        )
        self.client.force_authenticate(user=self.user)

    def test_you_have_to_be_logged_in(self):
        client = APIClient()

        response = client.get('/api/events/')

        self.assertEqual(response.status_code, 401)

    def test_create_event(self):
        response = self.client.post('/api/events/', {
            'title': 'TAP class',
            'date': '2026-10-01',
            'notes': 'bring ID',
        }, format='json')

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data['title'], 'TAP class')

    def test_list_events(self):
        self.client.post('/api/events/', {
            'title': 'TAP class',
            'date': '2026-10-01',
        }, format='json')

        response = self.client.get('/api/events/')

        self.assertEqual(len(response.data), 1)

    def test_update_event(self):
        created = self.client.post('/api/events/', {
            'title': 'TAP class',
            'date': '2026-10-01',
        }, format='json')

        response = self.client.patch(
            '/api/events/' + str(created.data['id']) + '/',
            {'notes': 'updated notes'},
            format='json',
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['notes'], 'updated notes')

    def test_delete_event(self):
        created = self.client.post('/api/events/', {
            'title': 'TAP class',
            'date': '2026-10-01',
        }, format='json')

        response = self.client.delete('/api/events/' + str(created.data['id']) + '/')

        self.assertEqual(response.status_code, 204)

    def test_event_without_a_title_fails(self):
        response = self.client.post('/api/events/', {'date': '2026-10-01'}, format='json')

        self.assertEqual(response.status_code, 400)
