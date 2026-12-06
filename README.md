# VetBridge (earlier version)

> This is an earlier build, kept for history. The version I actually finished is
> [ronnie-programmer/vetbridge](https://github.com/ronnie-programmer/vetbridge) — despite
> the `-v2` in this repo's name, that one is the later and more complete project.

A web app that helps service members get organized before they separate. You can keep
your separation deadlines on a calendar and look up VA facilities by ZIP code.

I built it because the separation checklist you get handed is a paper packet. It is a
learning project, not production software, and it is not connected to any VA system.

## Features

- Register, confirm your email, log in and out (JWT)
- Add, edit and delete events on your separation calendar
- Events coming up in the next week are highlighted
- Search VA facilities by ZIP code and type
- You can only see your own events

## Tech stack

Django, Django REST Framework, Simple JWT, PostgreSQL, React, Vite, Axios,
Docker Compose, Gunicorn, Nginx.

## Setup

Needs Python 3.12+, Node 22+ and PostgreSQL.

```bash
createuser -s vetbridge && createdb -O vetbridge vetbridge

cd backend
python3 -m venv venv
venv/bin/pip install -r requirements.txt
export DJANGO_DEBUG=true                     # local dev; see backend/.env.example
venv/bin/python manage.py migrate
venv/bin/python manage.py runserver          # API on :8000

cd ../frontend
npm install
npm run dev                                  # site on :5173
```

Emails are printed to the backend terminal instead of being sent, so after you
register, copy the confirmation link out of that terminal.

Facility search shows two sample facilities unless you put a VA API key in
`frontend/.env` as `VITE_VA_API_KEY` (request one at https://developer.va.gov).

## API

| Method | Endpoint |
|---|---|
| POST | /api/auth/register/ |
| POST | /api/auth/confirm/ |
| POST | /api/auth/login/ |
| POST | /api/auth/refresh/ |
| POST | /api/auth/logout/ |
| GET, POST | /api/events/ |
| PATCH, DELETE | /api/events/{id}/ |

The VA facility search runs in the browser, it does not go through Django.

## Tests

```bash
cd backend && venv/bin/python manage.py test
```

## Docker

Set a secret key first, then start it:

```bash
export DJANGO_SECRET_KEY="$(python3 -c 'import secrets; print(secrets.token_urlsafe(50))')"
docker compose up --build
```

Then open http://localhost.

## Things I would like to add

- Tests for the React side
- Reminder emails before a deadline
- Move the VA API call to the backend so the key is not in the frontend
