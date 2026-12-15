def user_id(client):
    return client.get("/users/me").json()["id"]


def test_admin_can_change_a_users_role(make_admin, make_client):
    admin = make_admin()
    visitor = make_client("vis")

    response = admin.patch(f"/users/{user_id(visitor)}/role", json={"role": "organizer"})
    assert response.status_code == 200
    assert response.json()["role"] == "organizer"


def test_role_must_be_a_known_one(make_admin, make_client):
    admin = make_admin()
    visitor = make_client("vis")

    response = admin.patch(f"/users/{user_id(visitor)}/role", json={"role": "king"})
    assert response.status_code == 422


def test_admin_cannot_change_own_role_or_delete_self(make_admin):
    admin = make_admin()
    own_id = user_id(admin)

    assert admin.patch(f"/users/{own_id}/role", json={"role": "visitor"}).status_code == 400
    assert admin.delete(f"/users/{own_id}").status_code == 400


def test_non_admins_cannot_change_roles(make_client):
    organizer = make_client("org", "organizer")
    visitor = make_client("vis")

    response = organizer.patch(f"/users/{user_id(visitor)}/role", json={"role": "admin"})
    assert response.status_code == 403


def test_admin_can_delete_another_user(make_admin, make_client):
    admin = make_admin()
    visitor = make_client("vis")

    assert admin.delete(f"/users/{user_id(visitor)}").status_code == 204
    assert len(admin.get("/users/").json()) == 1
