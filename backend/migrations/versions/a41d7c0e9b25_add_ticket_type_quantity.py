"""Add quantity to ticket types

Revision ID: a41d7c0e9b25
Revises: 88f22b977736
Create Date: 2026-12-15 20:10:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = 'a41d7c0e9b25'
down_revision: Union[str, Sequence[str], None] = '88f22b977736'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Existing ticket types get 100 tickets so nothing breaks after the upgrade.
    op.add_column(
        'TicketType',
        sa.Column('quantity', sa.Integer(), nullable=False, server_default='100'),
    )


def downgrade() -> None:
    op.drop_column('TicketType', 'quantity')
