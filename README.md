# ExpoWebApp

A web platform for exhibitions. Organizers create exhibitions and sell tickets, visitors browse and buy them, and admins manage everything.

[![CI](https://github.com/HarisVelic00/ExpoWebAppRework/actions/workflows/ci.yml/badge.svg)](https://github.com/HarisVelic00/ExpoWebAppRework/actions/workflows/ci.yml)

> Portfolio project. Checkout is simulated: no real payment is made and card details never leave the browser.

![Landing page](images/home.png)

## Features

- **Public pages:** anyone can browse exhibitions, search them, filter by industry and see ticket prices and availability without an account
- Registration and login with a secure cookie session
- Three roles, enforced on the server: **visitor**, **organizer** and **admin**
- Create, edit and delete exhibitions with locations and industries
- Ticket types per exhibition, each with a limited number of tickets. Sold-out types cannot be bought
- Ticket purchase by visitors through a demo checkout (card form with validation, order summary, success screen), and manual ticket issuing by organizers
- Sales statistics for organizers: tickets sold, revenue and how full each ticket type is, for their own exhibitions
- Admin page for changing user roles and deleting accounts
- Notifications
- Profile and password management
- A dashboard that shows different information for each role
- Works on phones: the dashboard menu slides in from the side on small screens

| Exhibition page                     | Checkout                         | Organizer sales                       |
| ----------------------------------- | -------------------------------- | ------------------------------------- |
| ![Exhibition page](images/expo.png) | ![Checkout](images/checkout.png) | ![Sales statistics](images/stats.png) |

| Admin: users                    | Mobile menu                       |
| ------------------------------- | --------------------------------- |
| ![Users page](images/users.png) | ![Mobile menu](images/mobile.png) |

## Roles

| Role      | Can do                                                                                                                                                |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Anyone    | Browse exhibitions and see ticket availability (no login needed)                                                                                      |
| Visitor   | Everything above, plus buy tickets (demo checkout) and see own tickets and notifications                                                              |
| Organizer | Everything a visitor can, plus manage exhibitions, ticket types and issued tickets, see sales statistics for their own exhibitions, and add locations |
| Admin     | Everything, plus manage users and industries and send notifications                                                                                   |

New accounts can register as visitor or organizer. Admins can only be created from the command line (see below).

## Tech stack

| Part     | Technologies                                                   |
| -------- | -------------------------------------------------------------- |
| Backend  | Python, FastAPI, SQLAlchemy, Alembic, Pydantic, PostgreSQL     |
| Frontend | React, TypeScript, Vite, Tailwind CSS, shadcn/ui, React Router |
| Tooling  | uv, Docker Compose, pytest, GitHub Actions                     |

## Getting started

You need Python 3.13 or newer, [uv](https://docs.astral.sh/uv/), Node.js 22 or newer and Docker Desktop.

### 1. Start the database

```bash
docker compose up -d
```

This starts PostgreSQL on port 5432 and pgAdmin on http://localhost:5050. The credentials in `compose.yaml` are for local development only.

### 2. Backend

```bash
cd backend
cp .env.example .env        # Windows: copy .env.example .env
```

Open `.env` and set `SECRET_KEY` to a long random value:

```bash
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Then install, create the tables and start the API:

```bash
uv sync
uv run python -m alembic upgrade head
uv run python -m uvicorn app.main:app --reload
```

The API runs on http://localhost:8000 and its documentation on http://localhost:8000/docs.

With `SEED_DEMO_DATA=true` in your `.env` (it is in `.env.example`), the first start also fills the empty database with demo data, see [Demo data](#demo-data).

### 3. Frontend

```bash
cd frontend
cp .env.example .env        # Windows: copy .env.example .env
npm install
npm run dev
```

Open http://localhost:5173.

### 4. Demo data

When `SEED_DEMO_DATA=true`, the API fills the database on startup with:

- 5 industries, 3 locations, 4 exhibitions and 5 ticket types (one of them almost sold out, so you can test that)
- 3 accounts, all with the password `Password123!`

| Username    | Role      |
| ----------- | --------- |
| `admin`     | Admin     |
| `organizer` | Organizer |
| `visitor`   | Visitor   |

Nothing is added twice, so it is safe to restart. You can also run it by hand with `uv run python -m scripts.seed_demo`.

Do not enable this on a real server, because these accounts have a public password. The setting is off unless you turn it on.

### 5. Create your own admin (optional)

```bash
cd backend
uv run python -m scripts.create_admin myadmin me@example.com
```

## Tests

The backend tests use a real PostgreSQL database and create the tables with the Alembic migrations, so the migrations are tested too. Create a separate test database once, then run the tests:

```bash
docker exec -it expo-web-db psql -U admin -c 'CREATE DATABASE "ExpoWebApp_test"'
cd backend
uv run python -m pytest
```

They check registration, login, the demo data, the origin check, the role rules (who can create, change or delete what), notifications, ticket capacity (including selling out and lowering the quantity) the admin user management and the sales statistics (including who is allowed to see them). The frontend is checked with `npm run lint` and `npm run build`. GitHub Actions runs all of it on every push, with the backend on Python 3.13, 3.14 and 3.15.

### Demo checkout

The checkout is a simulation. Use the test card `4242 4242 4242 4242` with any future expiry date and any 3 digits. The form checks the card number with the Luhn algorithm, the expiry date and the CVC, then waits a moment to imitate a payment. Only the ticket type and date are sent to the server, the card fields stay in the browser.

## Security notes

- Passwords are hashed with Argon2.
- The session token is stored in an `HttpOnly` cookie, so JavaScript cannot read it.
- Write requests are only accepted from the trusted frontend origins (see `TRUSTED_ORIGINS` in `backend/app/main.py`).
- Selling a ticket locks the ticket type row in the database, so two people cannot buy the last ticket at the same time.
- Roles are checked on the server for every protected endpoint. The frontend hides pages by role too, but that is only for convenience.
- Before deploying: set `secure=True` on the cookie (it needs HTTPS), add your real domain to the trusted origins, and use real database credentials.

## Project structure

```
├── backend/
│   ├── app/
│   │   ├── core/        # settings, security, dependencies (auth and roles)
│   │   ├── crud/        # database operations
│   │   ├── db/          # database session, demo data (seed.py)
│   │   ├── models/      # SQLAlchemy models
│   │   ├── routers/     # API endpoints
│   │   └── schemas/     # request and response models
│   ├── migrations/      # Alembic migrations
│   ├── scripts/         # create_admin.py, seed_demo.py
│   └── tests/
├── frontend/
│   └── src/             # pages, components, hooks, auth context, API helper
├── .github/workflows/   # CI
└── compose.yaml         # PostgreSQL and pgAdmin
```

## License

Available for educational and portfolio purposes.
