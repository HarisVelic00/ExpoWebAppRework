"""Fill the database with demo data (see app/db/seed.py).

    uv run python -m scripts.seed_demo
"""

from app.db.seed import PASSWORD, seed_demo_data


def main() -> None:
    seed_demo_data()
    print("Demo data is ready.")
    print(f"Log in as admin, organizer or visitor with the password {PASSWORD}")


if __name__ == "__main__":
    main()
