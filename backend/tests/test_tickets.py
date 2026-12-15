PURCHASE_DATE = "2030-06-02T09:00:00"


def buy(client, ticket_type_id):
    return client.post(
        "/tickets/purchase",
        json={"ticket_type_id": ticket_type_id, "date_from": PURCHASE_DATE},
    )


def tickets_left(client, ticket_type_id):
    return client.get(f"/ticket-types/{ticket_type_id}").json()["tickets_left"]


def test_new_ticket_type_shows_its_full_capacity(expo_setup):
    ticket_type = expo_setup["ticket_type"]
    assert ticket_type["quantity"] == 2
    assert ticket_type["tickets_left"] == 2


def test_buying_a_ticket_reduces_tickets_left(expo_setup, make_client):
    ticket_type_id = expo_setup["ticket_type"]["id"]
    visitor = make_client("vis")

    assert buy(visitor, ticket_type_id).status_code == 201
    assert tickets_left(visitor, ticket_type_id) == 1


def test_sold_out_ticket_type_cannot_be_bought(expo_setup, make_client):
    ticket_type_id = expo_setup["ticket_type"]["id"]

    assert buy(make_client("vis1"), ticket_type_id).status_code == 201
    assert buy(make_client("vis2"), ticket_type_id).status_code == 201

    late = buy(make_client("vis3"), ticket_type_id)
    assert late.status_code == 400
    assert "sold out" in late.json()["detail"]


def test_list_shows_tickets_left_for_every_type(expo_setup, make_client):
    visitor = make_client("vis")
    buy(visitor, expo_setup["ticket_type"]["id"])

    listed = visitor.get("/ticket-types/").json()
    assert [t["tickets_left"] for t in listed] == [1]


def test_quantity_cannot_go_below_tickets_already_sold(expo_setup, make_client):
    ticket_type = expo_setup["ticket_type"]
    buy(make_client("vis1"), ticket_type["id"])
    buy(make_client("vis2"), ticket_type["id"])

    response = expo_setup["organizer"].put(
        f"/ticket-types/{ticket_type['id']}",
        json={
            "name": ticket_type["name"],
            "valid_days_count": 1,
            "price": "10.00",
            "quantity": 1,
            "expo_id": ticket_type["expo_id"],
        },
    )
    assert response.status_code == 400


def test_quantity_can_be_raised_after_selling_out(expo_setup, make_client):
    ticket_type = expo_setup["ticket_type"]
    buy(make_client("vis1"), ticket_type["id"])
    buy(make_client("vis2"), ticket_type["id"])

    expo_setup["organizer"].put(
        f"/ticket-types/{ticket_type['id']}",
        json={
            "name": ticket_type["name"],
            "valid_days_count": 1,
            "price": "10.00",
            "quantity": 5,
            "expo_id": ticket_type["expo_id"],
        },
    )
    assert buy(make_client("vis3"), ticket_type["id"]).status_code == 201
