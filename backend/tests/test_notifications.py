def user_id(client):
    return client.get("/users/me").json()["id"]


def test_user_can_mark_own_notification_as_read(make_admin, make_client):
    admin = make_admin()
    visitor = make_client("vis")

    created = admin.post(
        "/notifications/",
        json={"title": "Hi", "content": "Welcome", "user_id": user_id(visitor)},
    )
    assert created.status_code == 201

    response = visitor.put(f"/notifications/{created.json()['id']}", json={"is_seen": True})
    assert response.status_code == 200
    assert response.json()["is_seen"] is True
    # title and content stay as they were
    assert response.json()["title"] == "Hi"


def test_user_cannot_update_someone_elses_notification(make_admin, make_client):
    admin = make_admin()
    visitor = make_client("vis")
    other = make_client("other")

    created = admin.post(
        "/notifications/",
        json={"title": "Hi", "content": "Welcome", "user_id": user_id(visitor)},
    )
    response = other.put(f"/notifications/{created.json()['id']}", json={"is_seen": True})
    assert response.status_code == 403
