from datetime import date

from sqlalchemy import (
    CheckConstraint,
    Column,
    Date,
    Integer,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import validates

from movie_reviews.config import db
from movie_reviews.utils import (
    validate_date_or_yyyy_mm_dd,
    validate_optional_string,
    validate_required_string,
)


class CuratedList(db.Model):
    __tablename__ = "curated_lists"

    id = Column(Integer, primary_key=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    director_id = Column(
        Integer,
        db.ForeignKey("directors.id", ondelete="SET NULL"),
        nullable=True,
    )
    date_added = Column(Date, default=date.today, nullable=False)

    subject_director = db.relationship(
        "Director",
        foreign_keys=[director_id],
    )
    items = db.relationship(
        "CuratedListItem",
        back_populates="curated_list",
        cascade="all, delete-orphan",
        order_by="CuratedListItem.position",
    )
    likes = db.relationship(
        "ListLike",
        back_populates="curated_list",
        cascade="all, delete-orphan",
        lazy="select",
    )
    comments = db.relationship(
        "ListComment",
        back_populates="curated_list",
        cascade="all, delete-orphan",
        lazy="select",
    )

    __table_args__ = (db.Index("ix_curated_lists_director_id", "director_id"),)

    def __repr__(self):
        return f"<CuratedList {self.id}: {self.title}>"

    @validates("title")
    def validate_title(self, key, value):
        return validate_required_string(value, "Title")

    @validates("description")
    def validate_description(self, key, value):
        return validate_optional_string(value, "Description")

    @validates("date_added")
    def validate_date_added(self, key, value):
        return validate_date_or_yyyy_mm_dd(value, "date_added")

    def to_payload(self):
        subject = self.subject_director
        return {
            "id": self.id,
            "title": self.title,
            "description": self.description,
            "director_id": self.director_id,
            "date_added": self.date_added.isoformat() if self.date_added else None,
            "director": (
                {
                    "id": subject.id,
                    "name": subject.name,
                    "cover_photo": subject.cover_photo,
                    "backdrop": subject.backdrop,
                }
                if subject is not None
                else None
            ),
            "items": [item.to_payload() for item in self.items],
        }


class CuratedListItem(db.Model):
    __tablename__ = "curated_list_items"

    id = Column(Integer, primary_key=True)
    list_id = Column(
        Integer,
        db.ForeignKey("curated_lists.id", ondelete="CASCADE"),
        nullable=False,
    )
    position = Column(Integer, nullable=False)
    movie_id = Column(
        Integer,
        db.ForeignKey("movies.id", ondelete="CASCADE"),
        nullable=True,
    )
    director_id = Column(
        Integer,
        db.ForeignKey("directors.id", ondelete="CASCADE"),
        nullable=True,
    )

    curated_list = db.relationship("CuratedList", back_populates="items")
    movie = db.relationship("Movie", foreign_keys=[movie_id])
    director = db.relationship("Director", foreign_keys=[director_id])

    __table_args__ = (
        UniqueConstraint("list_id", "position", name="uq_curated_list_items_position"),
        CheckConstraint(
            "(movie_id IS NOT NULL AND director_id IS NULL) OR "
            "(movie_id IS NULL AND director_id IS NOT NULL)",
            name="ck_curated_list_items_one_target",
        ),
        db.Index("ix_curated_list_items_list_id", "list_id"),
        db.Index("ix_curated_list_items_movie_id", "movie_id"),
        db.Index("ix_curated_list_items_director_id", "director_id"),
    )

    def __repr__(self):
        target = (
            f"movie {self.movie_id}"
            if self.movie_id is not None
            else f"director {self.director_id}"
        )
        return f"<CuratedListItem {self.id}: list {self.list_id} {target}>"

    def to_payload(self):
        movie = self.movie
        director = self.director
        return {
            "id": self.id,
            "position": self.position,
            "movie_id": self.movie_id,
            "director_id": self.director_id,
            "movie": _movie_card(movie) if movie is not None else None,
            "director": _director_card(director) if director is not None else None,
        }


def _movie_card(movie):
    director = movie.director
    release_date = movie.release_date
    return {
        "id": movie.id,
        "title": movie.title,
        "original_title": movie.original_title,
        "original_language": movie.original_language,
        "overview": movie.overview,
        "release_date": release_date.isoformat() if release_date else None,
        "cover_photo": movie.cover_photo,
        "backdrop": movie.backdrop,
        "director_id": movie.director_id,
        "director": (
            {"id": director.id, "name": director.name} if director is not None else None
        ),
    }


def _director_card(director):
    return {
        "id": director.id,
        "name": director.name,
        "cover_photo": director.cover_photo,
        "backdrop": director.backdrop,
        "biography": director.biography,
    }
