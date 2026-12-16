from decimal import Decimal
from sqlalchemy import func, select
from sqlalchemy.orm import Session
from app.models.ticket import Ticket
from app.models.ticket_type import TicketType


def get_expo_stats(db: Session, expo_id: int) -> dict:
    # Tickets sold and money made, one row per ticket type.
    sales = select(
        Ticket.ticket_type_id,
        func.count(Ticket.id),
        func.coalesce(func.sum(Ticket.price), 0),
    ).where(Ticket.expo_id == expo_id).group_by(Ticket.ticket_type_id)

    sold_by_type = {type_id: (count, money) for type_id, count, money in db.execute(sales)}

    ticket_types = db.scalars(
        select(TicketType).where(TicketType.expo_id == expo_id).order_by(TicketType.id)
    ).all()

    rows = []
    for ticket_type in ticket_types:
        sold, revenue = sold_by_type.get(ticket_type.id, (0, Decimal("0.00")))
        rows.append(
            {
                "id": ticket_type.id,
                "name": ticket_type.name,
                "price": ticket_type.price,
                "quantity": ticket_type.quantity,
                "sold": sold,
                "revenue": revenue,
            }
        )

    return {
        "expo_id": expo_id,
        "tickets_sold": sum(row["sold"] for row in rows),
        "tickets_total": sum(row["quantity"] for row in rows),
        "revenue": sum((row["revenue"] for row in rows), Decimal("0.00")),
        "ticket_types": rows,
    }
