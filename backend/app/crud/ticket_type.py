from sqlalchemy import func, select
from sqlalchemy.orm import Session
from app.models.ticket import Ticket
from app.models.ticket_type import TicketType
from app.schemas.ticket_type import TicketTypeCreate, TicketTypeUpdate


def get_ticket_types(db: Session) -> list[TicketType]:
    statement = select(TicketType).order_by(TicketType.name)
    return list(db.scalars(statement).all())


def count_sold(db: Session, ticket_type_id: int) -> int:
    statement = select(func.count(Ticket.id)).where(
        Ticket.ticket_type_id == ticket_type_id
    )
    return db.scalar(statement) or 0


def count_sold_by_type(db: Session) -> dict[int, int]:
    statement = select(Ticket.ticket_type_id, func.count(Ticket.id)).group_by(
        Ticket.ticket_type_id
    )
    return {type_id: sold for type_id, sold in db.execute(statement)}


def get_ticket_type(db: Session, ticket_type_id: int) -> TicketType | None:
    return db.get(TicketType, ticket_type_id)


def create_ticket_type(
    db: Session,
    ticket_type_data: TicketTypeCreate,
) -> TicketType:
    ticket_type = TicketType(
        name=ticket_type_data.name,
        valid_days_count=ticket_type_data.valid_days_count,
        price=ticket_type_data.price,
        quantity=ticket_type_data.quantity,
        expo_id=ticket_type_data.expo_id,
    )

    db.add(ticket_type)
    db.commit()
    db.refresh(ticket_type)

    return ticket_type


def update_ticket_type(
    db: Session,
    ticket_type: TicketType,
    ticket_type_data: TicketTypeUpdate,
) -> TicketType:
    ticket_type.name = ticket_type_data.name
    ticket_type.valid_days_count = ticket_type_data.valid_days_count
    ticket_type.price = ticket_type_data.price
    ticket_type.quantity = ticket_type_data.quantity
    ticket_type.expo_id = ticket_type_data.expo_id

    db.commit()
    db.refresh(ticket_type)

    return ticket_type


def delete_ticket_type(db: Session, ticket_type: TicketType) -> None:
    db.delete(ticket_type)
    db.commit()
