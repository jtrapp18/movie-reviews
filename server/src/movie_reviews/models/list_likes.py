from datetime import datetime

from sqlalchemy import Column, DateTime, ForeignKey, Integer, UniqueConstraint
from sqlalchemy_serializer import SerializerMixin

from movie_reviews.config import db


class ListLike(db.Model, SerializerMixin):
    __tablename__ = "list_likes"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    list_id = Column(
        Integer, ForeignKey("curated_lists.id", ondelete="CASCADE"), nullable=False
    )
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    __table_args__ = (
        UniqueConstraint("user_id", "list_id", name="uq_list_like_user_list"),
        db.Index("ix_list_likes_list_id", "list_id"),
        db.Index("ix_list_likes_user_list", "user_id", "list_id"),
    )

    user = db.relationship("User", back_populates="list_likes")
    curated_list = db.relationship("CuratedList", back_populates="likes")

    serialize_rules = ("-user.list_likes", "-curated_list.likes")

    def __repr__(self):
        return f"<ListLike user_id={self.user_id} list_id={self.list_id}>"
