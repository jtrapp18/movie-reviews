"""add list comments

Revision ID: f1b6d8e03a27
Revises: e8a3c4d52f19
Create Date: 2026-12-30 15:05:00.000000

"""

from alembic import op
import sqlalchemy as sa


revision = "f1b6d8e03a27"
down_revision = "e8a3c4d52f19"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "list_comments",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("list_id", sa.Integer(), nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("body", sa.Text(), nullable=False),
        sa.Column("parent_comment_id", sa.Integer(), nullable=True),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.Column("updated_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(
            ["list_id"],
            ["curated_lists.id"],
            name="fk_list_comments_list_id_curated_lists",
            ondelete="CASCADE",
        ),
        sa.ForeignKeyConstraint(
            ["parent_comment_id"],
            ["list_comments.id"],
            name="fk_list_comments_parent_comment_id_list_comments",
        ),
        sa.ForeignKeyConstraint(
            ["user_id"], ["users.id"], name="fk_list_comments_user_id_users"
        ),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        "ix_list_comments_list_id", "list_comments", ["list_id"], unique=False
    )
    op.create_index(
        "ix_list_comments_list_parent",
        "list_comments",
        ["list_id", "parent_comment_id"],
        unique=False,
    )
    op.create_index(
        "ix_list_comments_list_created",
        "list_comments",
        ["list_id", "created_at"],
        unique=False,
    )

    op.create_table(
        "list_comment_likes",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("comment_id", sa.Integer(), nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(
            ["comment_id"],
            ["list_comments.id"],
            name="fk_list_comment_likes_comment_id_list_comments",
            ondelete="CASCADE",
        ),
        sa.ForeignKeyConstraint(
            ["user_id"], ["users.id"], name="fk_list_comment_likes_user_id_users"
        ),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint(
            "user_id", "comment_id", name="uq_list_comment_like_user_comment"
        ),
    )
    op.create_index(
        "ix_list_comment_likes_comment_id",
        "list_comment_likes",
        ["comment_id"],
        unique=False,
    )
    op.create_index(
        "ix_list_comment_likes_user_comment",
        "list_comment_likes",
        ["user_id", "comment_id"],
        unique=False,
    )


def downgrade():
    op.drop_index("ix_list_comment_likes_user_comment", table_name="list_comment_likes")
    op.drop_index("ix_list_comment_likes_comment_id", table_name="list_comment_likes")
    op.drop_table("list_comment_likes")
    op.drop_index("ix_list_comments_list_created", table_name="list_comments")
    op.drop_index("ix_list_comments_list_parent", table_name="list_comments")
    op.drop_index("ix_list_comments_list_id", table_name="list_comments")
    op.drop_table("list_comments")
