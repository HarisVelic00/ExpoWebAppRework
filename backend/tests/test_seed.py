from fastapi.testclient import TestClient

from app.core.config import settings
from app.db.seed import PASSWORD, seed_demo_data
from app.main import app
from tests.conftest import ORIGIN


def test_seed_creates_demo_data(client):
    seed_demo_data()

    assert len(client.get("/industries/").json()) == 5
    assert len(client.get("/locations/").json()) == 3
    assert len(client.get("/expos/").json()) == 4
    assert len(client.get("/ticket-types/").json()) == 5


def test_seed_can_run_twice_without_duplicates(client):
    seed_demo_data()
    seed_demo_data()

    assert len(client.get("/industries/").json()) == 5
    assert len(client.get("/expos/").json()) == 4


def test_demo_users_can_log_in_with_their_roles(client):
    seed_demo_data()

    for username in ("admin", "organizer", "visitor"):
        session = TestClient(app, headers=ORIGIN)
        response = session.post(
            "/auth/login", json={"username": username, "password": PASSWORD}
        )
        assert response.status_code == 200
        assert session.get("/users/me").json()["role"] == username


def test_api_seeds_on_startup_only_when_enabled(monkeypatch):
    monkeypatch.setattr(settings, "seed_demo_data", False)
    with TestClient(app, headers=ORIGIN) as off:
        assert off.get("/expos/").json() == []

    monkeypatch.setattr(settings, "seed_demo_data", True)
    with TestClient(app, headers=ORIGIN) as on:
        assert len(on.get("/expos/").json()) == 4
