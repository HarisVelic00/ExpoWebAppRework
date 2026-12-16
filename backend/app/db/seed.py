"""Demo data for local development and testing.

Fills the database with industries, locations, three demo users, a few expos and
ticket types. Safe to run more than once: anything that already exists is skipped.

The demo users all share the password below. Never enable this on a real server.
"""

from datetime import datetime, timedelta

from sqlalchemy import select

from app.crud import user as user_crud
from app.db.session import SessionLocal
from app.models.expo import Expo
from app.models.industry import Industry
from app.models.location import Location
from app.models.ticket_type import TicketType
from app.schemas.user import UserCreate

PASSWORD = "Password123!"

INDUSTRIES = ["Technology", "Food & Drink", "Automotive", "Fashion", "Education"]

LOCATIONS = [
    ("Zmaja od Bosne 1", "Sarajevo", "71000"),
    ("Trg slobode 2", "Tuzla", "75000"),
    ("Kralja Tvrtka 5", "Mostar", "88000"),
]

USERS = [
    ("admin", "admin"),
    ("organizer", "organizer"),
    ("visitor", "visitor"),
]

# title, description, industry, location index, days from now (start), length in days
EXPOS = [
    ("Sarajevo Tech Expo", "Software, hardware and startups under one roof.", "Technology", 0, 30, 4),
    ("Food Festival", "Regional producers, tastings and workshops.", "Food & Drink", 1, 60, 3),
    ("Auto Show", "New and classic cars from across the region.", "Automotive", 0, 90, 5),
    ("Fashion Week", "Designers and brands from the Balkans.", "Fashion", 2, 120, 3),
]

# expo title, ticket name, valid days, price, quantity
TICKET_TYPES = [
    ("Sarajevo Tech Expo", "Day pass", 1, "15.00", 50),
    ("Sarajevo Tech Expo", "Full event", 4, "45.00", 20),
    ("Food Festival", "Tasting ticket", 1, "10.00", 2),
    ("Auto Show", "Weekend", 2, "25.00", 100),
    ("Fashion Week", "Runway pass", 1, "30.00", 40),
]


def seed_demo_data() -> None:
    with SessionLocal() as db:
        industries = {}
        for name in INDUSTRIES:
            industry = db.scalar(select(Industry).where(Industry.name == name))
            if industry is None:
                industry = Industry(name=name)
                db.add(industry)
            industries[name] = industry

        locations = []
        for address, city, zip_code in LOCATIONS:
            location = db.scalar(
                select(Location).where(
                    Location.address == address, Location.city == city
                )
            )
            if location is None:
                location = Location(address=address, city=city, zip_code=zip_code)
                db.add(location)
            locations.append(location)

        db.flush()

        users = {}
        for username, role in USERS:
            user = user_crud.get_user_by_username(db, username)
            if user is None:
                data = UserCreate(
                    username=username,
                    full_name=username.capitalize(),
                    email=f"{username}@example.com",
                    password=PASSWORD,
                )
                user = user_crud.create_user(db, data, role=role)
            users[username] = user

        today = datetime.now().replace(hour=9, minute=0, second=0, microsecond=0)
        expos = {}
        for title, description, industry, location, start, length in EXPOS:
            expo = db.scalar(select(Expo).where(Expo.title == title))
            if expo is None:
                opening = today + timedelta(days=start)
                expo = Expo(
                    title=title,
                    description=description,
                    date_of_opening=opening,
                    date_of_closing=opening + timedelta(days=length, hours=9),
                    work_hours_opening="09:00",
                    work_hours_closing="18:00",
                    organiser_id=users["organizer"].id,
                    location_id=locations[location].id,
                    industry_id=industries[industry].id,
                )
                db.add(expo)
                db.flush()
            expos[title] = expo

        for expo_title, name, days, price, quantity in TICKET_TYPES:
            expo = expos[expo_title]
            exists = db.scalar(
                select(TicketType).where(
                    TicketType.expo_id == expo.id, TicketType.name == name
                )
            )
            if exists is None:
                db.add(
                    TicketType(
                        name=name,
                        valid_days_count=days,
                        price=price,
                        quantity=quantity,
                        expo_id=expo.id,
                    )
                )

        db.commit()
