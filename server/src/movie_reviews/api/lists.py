from flask import request, session
from flask_restful import Resource
from sqlalchemy import func
from sqlalchemy.orm import joinedload, selectinload

from movie_reviews.config import db
from movie_reviews.models import (
    CuratedList,
    CuratedListItem,
    Director,
    ListLike,
    Movie,
    User,
)


def _admin_error():
    user_id = session.get("user_id")
    if not user_id:
        return {"error": "Authentication required"}, 401
    user = User.query.get(user_id)
    if user is None or not user.is_admin:
        return {"error": "Admin access required"}, 403
    return None


def attach_list_likes(payloads):
    items = payloads if isinstance(payloads, list) else [payloads]
    if not items:
        return payloads

    list_ids = [item["id"] for item in items]
    count_rows = (
        db.session.query(ListLike.list_id, func.count(ListLike.id))
        .filter(ListLike.list_id.in_(list_ids))
        .group_by(ListLike.list_id)
        .all()
    )
    counts = {row[0]: row[1] for row in count_rows}
    user_id = session.get("user_id")
    liked_ids = set()
    if user_id:
        liked_ids = {
            row[0]
            for row in db.session.query(ListLike.list_id)
            .filter(ListLike.list_id.in_(list_ids), ListLike.user_id == user_id)
            .all()
        }

    for item in items:
        item["like_count"] = counts.get(item["id"], 0)
        item["liked_by_me"] = item["id"] in liked_ids
    return payloads


def _list_query():
    return CuratedList.query.options(
        joinedload(CuratedList.subject_director),
        selectinload(CuratedList.items)
        .joinedload(CuratedListItem.movie)
        .joinedload(Movie.director),
        selectinload(CuratedList.items).joinedload(CuratedListItem.director),
    )


def _parse_positive_int(value, field_name):
    if isinstance(value, bool) or not isinstance(value, int):
        raise ValueError(f"{field_name} must be an integer.")
    if value <= 0:
        raise ValueError(f"{field_name} must be a positive integer.")
    return value


def _normalize_items(raw_items):
    if raw_items is None:
        return []
    if not isinstance(raw_items, list):
        raise ValueError("Items must be a list.")

    normalized = []
    seen_movies = set()
    seen_directors = set()
    kind = None

    for index, raw in enumerate(raw_items, start=1):
        if not isinstance(raw, dict):
            raise ValueError(f"Item {index} must be an object.")

        movie_id = raw.get("movie_id")
        director_id = raw.get("director_id")
        has_movie = movie_id is not None
        has_director = director_id is not None
        if has_movie == has_director:
            raise ValueError(
                f"Item {index} must include exactly one of movie_id or director_id."
            )

        if has_movie:
            movie_id = _parse_positive_int(movie_id, f"Item {index} movie_id")
            if kind == "director":
                raise ValueError("A list cannot mix movies and directors.")
            kind = "movie"
            if movie_id in seen_movies:
                raise ValueError("A movie can appear only once in a list.")
            seen_movies.add(movie_id)
            normalized.append({"movie_id": movie_id, "director_id": None})
        else:
            director_id = _parse_positive_int(director_id, f"Item {index} director_id")
            if kind == "movie":
                raise ValueError("A list cannot mix movies and directors.")
            kind = "director"
            if director_id in seen_directors:
                raise ValueError("A director can appear only once in a list.")
            seen_directors.add(director_id)
            normalized.append({"movie_id": None, "director_id": director_id})

    if seen_movies:
        found = {
            movie.id for movie in Movie.query.filter(Movie.id.in_(seen_movies)).all()
        }
        missing = sorted(seen_movies - found)
        if missing:
            raise ValueError(f"Movie not found: {missing[0]}.")

    if seen_directors:
        found = {
            director.id
            for director in Director.query.filter(Director.id.in_(seen_directors)).all()
        }
        missing = sorted(seen_directors - found)
        if missing:
            raise ValueError(f"Director not found: {missing[0]}.")

    return normalized


def _subject_director_id(raw_value, items):
    if raw_value is None:
        return None
    director_id = _parse_positive_int(raw_value, "director_id")
    if Director.query.get(director_id) is None:
        raise ValueError("Director not found.")
    if any(item["director_id"] is not None for item in items):
        raise ValueError("A list of directors cannot be attached to a director page.")
    return director_id


def _replace_items(curated_list, items):
    curated_list.items.clear()
    db.session.flush()
    for position, item in enumerate(items, start=1):
        curated_list.items.append(
            CuratedListItem(
                position=position,
                movie_id=item["movie_id"],
                director_id=item["director_id"],
            )
        )


def _apply_list_fields(curated_list, data, items, items_provided):
    if "title" in data or curated_list.id is None:
        curated_list.title = data.get("title")
    if "description" in data or curated_list.id is None:
        description = data.get("description")
        curated_list.description = description if description else None

    next_items = (
        items
        if items_provided
        else [
            {"movie_id": item.movie_id, "director_id": item.director_id}
            for item in curated_list.items
        ]
    )

    if "director_id" in data or curated_list.id is None:
        curated_list.director_id = _subject_director_id(
            data.get("director_id"), next_items
        )
    elif curated_list.director_id is not None and any(
        item["director_id"] is not None for item in next_items
    ):
        raise ValueError("A list of directors cannot be attached to a director page.")

    if items_provided:
        _replace_items(curated_list, items)


class Lists(Resource):
    def get(self):
        lists = (
            _list_query().order_by(CuratedList.title.asc(), CuratedList.id.asc()).all()
        )
        return (
            attach_list_likes([curated_list.to_payload() for curated_list in lists]),
            200,
        )

    def post(self):
        denied = _admin_error()
        if denied:
            return denied

        data = request.get_json() or {}
        try:
            items = _normalize_items(data.get("items"))
            curated_list = CuratedList()
            db.session.add(curated_list)
            _apply_list_fields(curated_list, data, items, True)
            db.session.commit()
        except ValueError as exc:
            db.session.rollback()
            return {"error": str(exc)}, 400

        created = _list_query().filter_by(id=curated_list.id).one()
        return attach_list_likes(created.to_payload()), 201


class ListById(Resource):
    def get(self, list_id):
        curated_list = _list_query().filter_by(id=list_id).first()
        if curated_list is None:
            return {"error": "List not found"}, 404
        return attach_list_likes(curated_list.to_payload()), 200

    def patch(self, list_id):
        denied = _admin_error()
        if denied:
            return denied

        curated_list = _list_query().filter_by(id=list_id).first()
        if curated_list is None:
            return {"error": "List not found"}, 404

        data = request.get_json() or {}
        items_provided = "items" in data
        try:
            items = _normalize_items(data.get("items")) if items_provided else []
            _apply_list_fields(curated_list, data, items, items_provided)
            db.session.commit()
        except ValueError as exc:
            db.session.rollback()
            return {"error": str(exc)}, 400

        updated = _list_query().filter_by(id=list_id).one()
        return attach_list_likes(updated.to_payload()), 200

    def delete(self, list_id):
        denied = _admin_error()
        if denied:
            return denied

        curated_list = CuratedList.query.get(list_id)
        if curated_list is None:
            return {"error": "List not found"}, 404

        db.session.delete(curated_list)
        db.session.commit()
        return {"message": "List deleted"}, 200


class DirectorLists(Resource):
    def get(self, director_id):
        director = Director.query.get(director_id)
        if director is None:
            return {"error": "Director not found"}, 404

        lists = (
            _list_query()
            .filter(CuratedList.director_id == director_id)
            .order_by(CuratedList.title.asc(), CuratedList.id.asc())
            .all()
        )
        return (
            attach_list_likes([curated_list.to_payload() for curated_list in lists]),
            200,
        )


def register_routes(api):
    api.add_resource(Lists, "/api/lists")
    api.add_resource(ListById, "/api/lists/<int:list_id>")
    api.add_resource(DirectorLists, "/api/directors/<int:director_id>/lists")
