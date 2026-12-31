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
from movie_reviews.config import api, app, db  # noqa: E402
from movie_reviews.models import Director, Movie, Review, User  # noqa: E402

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
        director_id=director_id,
    )


@pytest.fixture()
def client():
    app.config["TESTING"] = True
    with app.app_context():
        db.drop_all()
        db.create_all()
        yield app.test_client()
        db.session.remove()
        db.drop_all()


@pytest.fixture()
def sample_data(client):
    director = Director(
        name="Test Director",
        cover_photo="https://example.com/director.jpg",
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
    admin = User(
        username="adminuser",
        email="admin@example.com",
        is_admin=True,
    )
    admin._password_hash = "hashed"  # pragma: allowlist secret
    db.session.add_all([review, admin])
    db.session.commit()

    return {
        "director_id": director.id,
        "published_id": published.id,
        "published_external_id": published.external_id,
        "unfinished_id": unfinished.id,
        "unfinished_external_id": unfinished.external_id,
        "admin_id": admin.id,
    }


@pytest.fixture()
def admin_client(client, sample_data):
    with client.session_transaction() as session:
        session["user_id"] = sample_data["admin_id"]
    return client
