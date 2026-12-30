"""add curated lists

Revision ID: c4e8a1b70d21
Revises: fb38617af53a
Create Date: 2026-12-30 08:45:00.000000

"""

from alembic import op
import sqlalchemy as sa


revision = "c4e8a1b70d21"
down_revision = "fb38617af53a"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "curated_lists",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("title", sa.String(length=255), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("director_id", sa.Integer(), nullable=True),
        sa.ForeignKeyConstraint(
            ["director_id"],
            ["directors.id"],
            name="fk_curated_lists_director_id_directors",
            ondelete="SET NULL",
        ),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        "ix_curated_lists_director_id",
        "curated_lists",
        ["director_id"],
        unique=False,
    )

    op.create_table(
        "curated_list_items",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("list_id", sa.Integer(), nullable=False),
        sa.Column("position", sa.Integer(), nullable=False),
        sa.Column("movie_id", sa.Integer(), nullable=True),
        sa.Column("director_id", sa.Integer(), nullable=True),
        sa.CheckConstraint(
            "(movie_id IS NOT NULL AND director_id IS NULL) OR "
            "(movie_id IS NULL AND director_id IS NOT NULL)",
            name="ck_curated_list_items_one_target",
        ),
        sa.ForeignKeyConstraint(
            ["director_id"],
            ["directors.id"],
            name="fk_curated_list_items_director_id_directors",
            ondelete="CASCADE",
        ),
        sa.ForeignKeyConstraint(
            ["list_id"],
            ["curated_lists.id"],
            name="fk_curated_list_items_list_id_curated_lists",
            ondelete="CASCADE",
        ),
        sa.ForeignKeyConstraint(
            ["movie_id"],
            ["movies.id"],
            name="fk_curated_list_items_movie_id_movies",
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint(
            "list_id", "position", name="uq_curated_list_items_position"
        ),
    )
    op.create_index(
        "ix_curated_list_items_list_id",
        "curated_list_items",
        ["list_id"],
        unique=False,
    )
    op.create_index(
        "ix_curated_list_items_movie_id",
        "curated_list_items",
        ["movie_id"],
        unique=False,
    )
    op.create_index(
        "ix_curated_list_items_director_id",
        "curated_list_items",
        ["director_id"],
        unique=False,
    )


def downgrade():
    op.drop_index("ix_curated_list_items_director_id", table_name="curated_list_items")
    op.drop_index("ix_curated_list_items_movie_id", table_name="curated_list_items")
    op.drop_index("ix_curated_list_items_list_id", table_name="curated_list_items")
    op.drop_table("curated_list_items")
    op.drop_index("ix_curated_lists_director_id", table_name="curated_lists")
    op.drop_table("curated_lists")
