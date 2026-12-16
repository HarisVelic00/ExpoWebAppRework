from tests.test_tickets import buy


def stats(client, expo_id):
    return client.get(f"/expos/{expo_id}/stats")


def test_stats_start_at_zero(expo_setup):
    expo_id = expo_setup["expo"]["id"]

    data = stats(expo_setup["organizer"], expo_id).json()
    assert data["tickets_sold"] == 0
    assert data["tickets_total"] == 2
    assert float(data["revenue"]) == 0


def test_stats_count_sales_and_money(expo_setup, make_client):
    expo_id = expo_setup["expo"]["id"]
    ticket_type_id = expo_setup["ticket_type"]["id"]
    buy(make_client("vis1"), ticket_type_id)
    buy(make_client("vis2"), ticket_type_id)

    data = stats(expo_setup["organizer"], expo_id).json()
    assert data["tickets_sold"] == 2
    assert float(data["revenue"]) == 20

    row = data["ticket_types"][0]
    assert (row["name"], row["sold"], row["quantity"]) == ("Day pass", 2, 2)
    assert float(row["revenue"]) == 20


def test_admin_can_see_any_expo_stats(expo_setup):
    expo_id = expo_setup["expo"]["id"]
    assert stats(expo_setup["admin"], expo_id).status_code == 200


def test_other_organizers_and_visitors_cannot_see_stats(expo_setup, make_client):
    expo_id = expo_setup["expo"]["id"]

    assert stats(make_client("other", "organizer"), expo_id).status_code == 403
    assert stats(make_client("vis"), expo_id).status_code == 403


def test_anonymous_cannot_see_stats(expo_setup, client):
    assert stats(client, expo_setup["expo"]["id"]).status_code == 401


def test_stats_for_missing_expo_is_404(expo_setup):
    assert stats(expo_setup["admin"], 9999).status_code == 404
