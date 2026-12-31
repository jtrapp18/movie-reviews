"""Shared fixtures for Flask API tests."""

import os
import sys
import tempfile
from datetime import date
from pathlib import Path

import pytest

# Force an isolated SQLite database before the Flask app is imported.
_DB_FD, _DB_PATH = tempfile.mkstemp(suffix=".db")
os.close(_DB_FD)
os.environ["DATABASE_PUBLIC_URL"] = f"sqlite:///{_DB_PATH}"
os.environ["DATABASE_URL"] = f"sqlite:///{_DB_PATH}"

SERVER_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(SERVER_ROOT / "src"))
sys.path.insert(0, str(SERVER_ROOT))

from movie_reviews.api import ROUTE_MODULES  # noqa: E402
from movie_reviews.api import comments as comments_api  # noqa: E402
from movie_reviews.config import api, app, db  # noqa: E402
from movie_reviews.models import (  # noqa: E402
    CuratedList,
    CuratedListItem,
    Director,
    Movie,
    Review,
    User,
)

for register in ROUTE_MODULES:
    register(api)


def _make_movie(title, external_id, director_id=None):
    return Movie(
        external_id=external_id,
        original_language="en",
        original_title=title,
        overview=f"{title} overview",
        title=title,
        release_date=date(2001, 1, 1),
        cover_photo="https://example.com/poster.jpg",
        backdrop="https://example.com/backdrop.jpg",
        director_id=director_id,
    )


def _make_user(username, email, is_admin=False):
    user = User(
        username=username,
        email=email,
        is_admin=is_admin,
    )
    user._password_hash = "hashed"  # pragma: allowlist secret
    return user


@pytest.fixture()
def client():
    app.config["TESTING"] = True
    comments_api._comment_cache.clear()
    comments_api._list_comment_cache.clear()
    with app.app_context():
        db.drop_all()
        db.create_all()
        yield app.test_client()
        db.session.remove()
        db.drop_all()
        comments_api._comment_cache.clear()
        comments_api._list_comment_cache.clear()


@pytest.fixture()
def sample_data(client):
    director = Director(
        name="Alfred Hitchcock",
        cover_photo="https://example.com/director.jpg",
        backdrop="hitchcock-backdrop.jpg",
    )
    db.session.add(director)
    db.session.flush()

    published = _make_movie("Published Movie", 101, director.id)
    unfinished = _make_movie("Unfinished Movie", 202, director.id)
    db.session.add_all([published, unfinished])
    db.session.flush()

    review = Review(
        title="Published Review",
        rating=6,
        review_text="A complete published review.",
        movie_id=published.id,
        content_type="review",
    )

    curated_list = CuratedList(
        title="Hitchcock in order",
        description="A starter path through Hitchcock.",
        director_id=director.id,
        date_added=date(2026, 3, 15),
    )
    db.session.add(curated_list)
    db.session.flush()
    db.session.add(
        CuratedListItem(
            list_id=curated_list.id,
            position=1,
            movie_id=published.id,
        )
    )

    other_list = CuratedList(
        title="Late-night favorites",
        description="Quiet movies for after midnight.",
        date_added=date(2026, 4, 1),
    )
    db.session.add(other_list)

    admin = _make_user("adminuser", "admin@example.com", is_admin=True)
    visitor = _make_user("visitor", "visitor@example.com")
    other = _make_user("otheruser", "other@example.com")
    db.session.add_all([review, admin, visitor, other])
    db.session.commit()

    return {
        "director_id": director.id,
        "movie_id": published.id,
        "published_id": published.id,
        "published_external_id": published.external_id,
        "unfinished_id": unfinished.id,
        "unfinished_external_id": unfinished.external_id,
        "list_id": curated_list.id,
        "other_list_id": other_list.id,
        "admin_id": admin.id,
        "visitor_id": visitor.id,
        "other_id": other.id,
    }


@pytest.fixture()
def admin_client(client, sample_data):
    with client.session_transaction() as session:
        session["user_id"] = sample_data["admin_id"]
    return client


@pytest.fixture()
def visitor_client(client, sample_data):
    with client.session_transaction() as session:
        session["user_id"] = sample_data["visitor_id"]
    return client
