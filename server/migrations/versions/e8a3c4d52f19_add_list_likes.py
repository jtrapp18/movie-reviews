"""add list likes

Revision ID: e8a3c4d52f19
Revises: d7f2b9c41e08
Create Date: 2026-12-30 14:55:00.000000

"""

from alembic import op
import sqlalchemy as sa


revision = "e8a3c4d52f19"
down_revision = "d7f2b9c41e08"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "list_likes",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("list_id", sa.Integer(), nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(
            ["list_id"],
            ["curated_lists.id"],
            name="fk_list_likes_list_id_curated_lists",
            ondelete="CASCADE",
        ),
        sa.ForeignKeyConstraint(
            ["user_id"], ["users.id"], name="fk_list_likes_user_id_users"
        ),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("user_id", "list_id", name="uq_list_like_user_list"),
    )
    op.create_index("ix_list_likes_list_id", "list_likes", ["list_id"], unique=False)
    op.create_index(
        "ix_list_likes_user_list", "list_likes", ["user_id", "list_id"], unique=False
    )


def downgrade():
    op.drop_index("ix_list_likes_user_list", table_name="list_likes")
    op.drop_index("ix_list_likes_list_id", table_name="list_likes")
    op.drop_table("list_likes")
