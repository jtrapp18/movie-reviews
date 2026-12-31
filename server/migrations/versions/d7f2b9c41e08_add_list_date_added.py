"""add list date_added

Revision ID: d7f2b9c41e08
Revises: c4e8a1b70d21
Create Date: 2026-12-30 13:25:00.000000

"""

from alembic import op
import sqlalchemy as sa


revision = "d7f2b9c41e08"
down_revision = "c4e8a1b70d21"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column(
        "curated_lists",
        sa.Column("date_added", sa.Date(), nullable=True),
    )
    op.execute(
        "UPDATE curated_lists SET date_added = CURRENT_DATE WHERE date_added IS NULL"
    )
    op.alter_column("curated_lists", "date_added", nullable=False)


def downgrade():
    op.drop_column("curated_lists", "date_added")
