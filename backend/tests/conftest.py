"""Test setup.

The tests need a real PostgreSQL database (set DATABASE_URL to a *test*
database, never your development one). The tables are created by running the
Alembic migrations, so the migrations are tested too.
"""

import os

import pytest
from alembic import command
from alembic.config import Config
from fastapi.testclient import TestClient
from sqlalchemy import text

# Must be set before the app is imported, because settings are read on import.
os.environ.setdefault(
    "DATABASE_URL",
    "postgresql+psycopg://admin:admin@localhost:5432/ExpoWebApp_test",
)
os.environ.setdefault("SECRET_KEY", "test-only-secret-key-0123456789abcdef")
# Tests start from an empty database, whatever the developer's .env says.
os.environ["SEED_DEMO_DATA"] = "false"

from app.db.session import engine  # noqa: E402
from app.main import app  # noqa: E402

ORIGIN = {"Origin": "http://localhost:5173"}


@pytest.fixture(scope="session", autouse=True)
def migrated_database():
    command.upgrade(Config("alembic.ini"), "head")
    yield


@pytest.fixture(autouse=True)
def clean_tables():
    """Empty every table before each test so tests do not affect each other."""
    with engine.begin() as conn:
        tables = conn.execute(
            text(
                "SELECT tablename FROM pg_tables "
                "WHERE schemaname = 'public' AND tablename <> 'alembic_version'"
            )
        ).scalars()
        names = ", ".join(f'"{t}"' for t in tables)
        if names:
            conn.execute(text(f"TRUNCATE {names} RESTART IDENTITY CASCADE"))
    yield


@pytest.fixture
def client():
    with TestClient(app, headers=ORIGIN) as c:
        yield c


@pytest.fixture
def make_client():
    """Create a separate logged-in client (own cookies) for a given role."""

    def _make(username: str, role: str = "visitor") -> TestClient:
        c = TestClient(app, headers=ORIGIN)
        response = c.post(
            "/auth/register",
            json={
                "username": username,
                "full_name": f"Test {username}",
                "email": f"{username}@test.com",
                "password": "Password123!",
                "role": role,
            },
        )
        assert response.status_code == 201, response.text
        return c

    return _make


@pytest.fixture
def make_admin():
    """Create an admin directly in the database (the API cannot do it)."""
    from app.crud import user as user_crud
    from app.db.session import SessionLocal
    from app.schemas.user import UserCreate

    def _make(username: str = "boss") -> TestClient:
        data = UserCreate(
            username=username,
            full_name=username,
            email=f"{username}@test.com",
            password="Password123!",
        )
        with SessionLocal() as db:
            user_crud.create_user(db, data, role="admin")

        c = TestClient(app, headers=ORIGIN)
        response = c.post(
            "/auth/login", json={"username": username, "password": "Password123!"}
        )
        assert response.status_code == 200, response.text
        return c

    return _make


@pytest.fixture
def expo_setup(make_admin, make_client):
    """An organizer with an expo that has one ticket type with 2 tickets."""
    admin = make_admin()
    industry = admin.post("/industries/", json={"name": "Tech"}).json()
    organizer = make_client("org", "organizer")
    expo = organizer.post(
        "/expos/",
        json={
            "title": "Tech Expo",
            "date_of_opening": "2030-06-01T09:00:00",
            "date_of_closing": "2030-06-05T18:00:00",
            "industry_id": industry["id"],
        },
    ).json()
    ticket_type = organizer.post(
        "/ticket-types/",
        json={
            "name": "Day pass",
            "valid_days_count": 1,
            "price": "10.00",
            "quantity": 2,
            "expo_id": expo["id"],
        },
    ).json()
    return {
        "admin": admin,
        "organizer": organizer,
        "expo": expo,
        "ticket_type": ticket_type,
    }
