from datetime import datetime

from sqlalchemy import Column, DateTime, ForeignKey, Integer, Text
from sqlalchemy_serializer import SerializerMixin

from movie_reviews.config import db


class ListComment(db.Model, SerializerMixin):
    __tablename__ = "list_comments"
    __table_args__ = (
        db.Index("ix_list_comments_list_id", "list_id"),
        db.Index("ix_list_comments_list_parent", "list_id", "parent_comment_id"),
        db.Index("ix_list_comments_list_created", "list_id", "created_at"),
    )

    id = Column(Integer, primary_key=True)
    list_id = Column(
        Integer, ForeignKey("curated_lists.id", ondelete="CASCADE"), nullable=False
    )
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    body = Column(Text, nullable=False)
    parent_comment_id = Column(Integer, ForeignKey("list_comments.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(
        DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False
    )

    curated_list = db.relationship("CuratedList", back_populates="comments")
    user = db.relationship("User", back_populates="list_comments")
    likes = db.relationship(
        "ListCommentLike",
        back_populates="comment",
        cascade="all, delete-orphan",
        lazy="select",
    )
    replies = db.relationship(
        "ListComment",
        backref=db.backref("parent", remote_side=[id]),
        cascade="all, delete-orphan",
        lazy="select",
    )

    serialize_rules = (
        "-curated_list.comments",
        "-user.list_comments",
        "-replies.parent",
        "-likes.comment",
    )

    def __repr__(self):
        return f"<ListComment {self.id} on List {self.list_id} by User {self.user_id}>"
