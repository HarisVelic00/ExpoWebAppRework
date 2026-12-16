from decimal import Decimal
from pydantic import BaseModel


class TicketTypeStats(BaseModel):
    id: int
    name: str
    price: Decimal
    quantity: int
    sold: int
    revenue: Decimal


class ExpoStats(BaseModel):
    expo_id: int
    tickets_sold: int
    tickets_total: int
    revenue: Decimal
    ticket_types: list[TicketTypeStats]
