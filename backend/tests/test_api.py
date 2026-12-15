LOCATION = {
    "name": "Main Hall",
    "address": "1 Example Street",
    "city": "Sarajevo",
    "zip_code": "71000",
}


def test_register_and_read_own_profile(make_client):
    user = make_client("alice")
    me = user.get("/users/me")
    assert me.status_code == 200
    assert me.json()["username"] == "alice"
    assert me.json()["role"] == "visitor"


def test_cannot_register_as_admin(client):
    response = client.post(
        "/auth/register",
        json={
            "username": "mallory",
            "full_name": "Mallory",
            "email": "mallory@test.com",
            "password": "Password123!",
            "role": "admin",
        },
    )
    assert response.status_code == 422


def test_login_with_wrong_password_fails(make_client, client):
    make_client("bob")
    response = client.post(
        "/auth/login", json={"username": "bob", "password": "wrong-password"}
    )
    assert response.status_code == 401


def test_requests_from_unknown_origin_are_rejected(client):
    response = client.post(
        "/auth/login",
        json={"username": "x", "password": "y"},
        headers={"Origin": "https://evil.example"},
    )
    assert response.status_code == 403


def test_anonymous_cannot_write_reference_data(client):
    assert client.post("/industries/", json={"name": "Tech"}).status_code == 401
    assert client.post("/locations/", json=LOCATION).status_code == 401
    assert client.delete("/industries/1").status_code == 401


def test_public_can_read_reference_data(client):
    assert client.get("/industries/").status_code == 200
    assert client.get("/locations/").status_code == 200


def test_visitor_cannot_create_location_but_organizer_can(make_client):
    assert make_client("vis", "visitor").post("/locations/", json=LOCATION).status_code == 403
    assert make_client("org", "organizer").post("/locations/", json=LOCATION).status_code == 201


def test_only_admin_can_create_industries(make_client):
    organizer = make_client("org", "organizer")
    assert organizer.post("/industries/", json={"name": "Tech"}).status_code == 403


def test_visitor_cannot_create_ticket_types(make_client):
    visitor = make_client("vis", "visitor")
    response = visitor.post("/ticket-types/", json={"name": "VIP"})
    assert response.status_code == 403


def test_only_admin_can_list_users(make_client):
    organizer = make_client("org", "organizer")
    assert organizer.get("/users/").status_code == 403
