"""Create an admin user.

Registration through the API only allows the visitor and organizer roles, so
the first admin has to be created from the command line:

    uv run python -m scripts.create_admin USERNAME EMAIL
"""

import getpass
import sys

from app.crud import user as user_crud
from app.db.session import SessionLocal
from app.schemas.user import UserCreate


def main() -> None:
    if len(sys.argv) != 3:
        sys.exit("Usage: python -m scripts.create_admin USERNAME EMAIL")

    username, email = sys.argv[1], sys.argv[2]
    password = getpass.getpass("Password (min 8 characters): ")

    data = UserCreate(
        username=username,
        full_name=username,
        email=email,
        password=password,
    )

    with SessionLocal() as db:
        if user_crud.get_user_by_username(db, username):
            sys.exit(f"User '{username}' already exists.")
        user_crud.create_user(db, data, role="admin")

    print(f"Admin '{username}' created.")


if __name__ == "__main__":
    main()
