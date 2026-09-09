from django.core import mail
from rest_framework.test import APITestCase

from .models import EmailConfirmationToken, User


class AccountsTests(APITestCase):

    def test_register(self):
        response = self.client.post('/api/auth/register/', {
            'email': 'test@example.com',
            'password': 'testpassword123',
        }, format='json')

        self.assertEqual(response.status_code, 201)
        user = User.objects.get(email='test@example.com')
        self.assertFalse(user.is_active)

    def test_register_sends_an_email(self):
        self.client.post('/api/auth/register/', {
            'email': 'test@example.com',
            'password': 'testpassword123',
        }, format='json')

        self.assertEqual(len(mail.outbox), 1)

    def test_register_twice_with_the_same_email_fails(self):
        self.client.post('/api/auth/register/', {
            'email': 'test@example.com',
            'password': 'testpassword123',
        }, format='json')
        response = self.client.post('/api/auth/register/', {
            'email': 'test@example.com',
            'password': 'testpassword123',
        }, format='json')

        self.assertEqual(response.status_code, 400)

    def test_confirm_email(self):
        self.client.post('/api/auth/register/', {
            'email': 'test@example.com',
            'password': 'testpassword123',
        }, format='json')
        token = EmailConfirmationToken.objects.get(user__email='test@example.com').token

        response = self.client.post('/api/auth/confirm/', {'token': str(token)}, format='json')

        self.assertEqual(response.status_code, 200)
        self.assertTrue(User.objects.get(email='test@example.com').is_active)

    def test_confirm_with_a_bad_token(self):
        response = self.client.post('/api/auth/confirm/', {'token': 'abc123'}, format='json')

        self.assertEqual(response.status_code, 400)

    def test_login(self):
        self.client.post('/api/auth/register/', {
            'email': 'test@example.com',
            'password': 'testpassword123',
        }, format='json')
        token = EmailConfirmationToken.objects.get(user__email='test@example.com').token
        self.client.post('/api/auth/confirm/', {'token': str(token)}, format='json')

        response = self.client.post('/api/auth/login/', {
            'email': 'test@example.com',
            'password': 'testpassword123',
        }, format='json')

        self.assertEqual(response.status_code, 200)
        self.assertIn('access', response.data)

    def test_login_with_the_wrong_password(self):
        self.client.post('/api/auth/register/', {
            'email': 'test@example.com',
            'password': 'testpassword123',
        }, format='json')
        token = EmailConfirmationToken.objects.get(user__email='test@example.com').token
        self.client.post('/api/auth/confirm/', {'token': str(token)}, format='json')

        response = self.client.post('/api/auth/login/', {
            'email': 'test@example.com',
            'password': 'wrongpassword',
        }, format='json')

        self.assertEqual(response.status_code, 401)

    def test_logout(self):
        self.client.post('/api/auth/register/', {
            'email': 'test@example.com',
            'password': 'testpassword123',
        }, format='json')
        token = EmailConfirmationToken.objects.get(user__email='test@example.com').token
        self.client.post('/api/auth/confirm/', {'token': str(token)}, format='json')
        login = self.client.post('/api/auth/login/', {
            'email': 'test@example.com',
            'password': 'testpassword123',
        }, format='json')

        response = self.client.post(
            '/api/auth/logout/',
            {'refresh': login.data['refresh']},
            format='json',
            HTTP_AUTHORIZATION='Bearer ' + login.data['access'],
        )

        self.assertEqual(response.status_code, 204)
