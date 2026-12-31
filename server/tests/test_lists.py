"""API tests for curated list posts, search, likes, comments, and activity."""

from datetime import date

from movie_reviews.config import db
from movie_reviews.models import CuratedList, ListComment, ListCommentLike, ListLike


def test_list_payload_includes_publish_date_and_likes(client, sample_data):
    response = client.get("/api/lists")

    assert response.status_code == 200
    lists = {item["id"]: item for item in response.get_json()}
    hitchcock = lists[sample_data["list_id"]]

    assert hitchcock["date_added"] == "2026-03-15"
    assert hitchcock["like_count"] == 0
    assert hitchcock["liked_by_me"] is False


def test_list_detail_includes_publish_date(client, sample_data):
    response = client.get(f"/api/lists/{sample_data['list_id']}")

    assert response.status_code == 200
    payload = response.get_json()
    assert payload["date_added"] == "2026-03-15"
    assert payload["like_count"] == 0
    assert payload["liked_by_me"] is False


def test_creating_a_list_sets_publish_date(admin_client, sample_data):
    response = admin_client.post(
        "/api/lists",
        json={
            "title": "Directors to start with",
            "description": "A first set of directors.",
            "items": [{"director_id": sample_data["director_id"]}],
        },
    )

    assert response.status_code == 201
    payload = response.get_json()
    assert payload["date_added"] == date.today().isoformat()
    assert payload["like_count"] == 0


def test_editing_a_list_does_not_change_publish_date(admin_client, sample_data):
    response = admin_client.patch(
        f"/api/lists/{sample_data['list_id']}",
        json={"title": "Hitchcock, in order"},
    )

    assert response.status_code == 200
    payload = response.get_json()
    assert payload["title"] == "Hitchcock, in order"
    assert payload["date_added"] == "2026-03-15"


def test_director_lists_include_like_fields(client, sample_data):
    response = client.get(f"/api/directors/{sample_data['director_id']}/lists")

    assert response.status_code == 200
    payload = response.get_json()
    assert len(payload) == 1
    assert payload[0]["id"] == sample_data["list_id"]
    assert payload[0]["like_count"] == 0
    assert payload[0]["liked_by_me"] is False


def test_empty_search_includes_lists_key(client):
    response = client.get("/api/search")

    assert response.status_code == 200
    payload = response.get_json()
    assert payload["lists"] == []
    assert payload["totalResults"] == 0


def test_search_matches_list_title_and_description(client, sample_data):
    by_title = client.get("/api/search?q=Hitchcock")
    by_description = client.get("/api/search?q=midnight")

    assert by_title.status_code == 200
    title_payload = by_title.get_json()
    title_ids = {item["id"] for item in title_payload["lists"]}
    assert sample_data["list_id"] in title_ids
    assert title_payload["lists"][0]["like_count"] == 0
    assert title_payload["totalResults"] >= 1

    assert by_description.status_code == 200
    description_ids = {item["id"] for item in by_description.get_json()["lists"]}
    assert sample_data["other_list_id"] in description_ids


def test_unauthenticated_list_like_is_rejected(client, sample_data):
    response = client.post(f"/api/lists/{sample_data['list_id']}/like")

    assert response.status_code == 401


def test_list_like_toggles_and_updates_payload(visitor_client, sample_data):
    like = visitor_client.post(f"/api/lists/{sample_data['list_id']}/like")
    assert like.status_code == 200
    assert like.get_json() == {"liked": True, "like_count": 1}

    detail = visitor_client.get(f"/api/lists/{sample_data['list_id']}")
    payload = detail.get_json()
    assert payload["like_count"] == 1
    assert payload["liked_by_me"] is True

    unlike = visitor_client.post(f"/api/lists/{sample_data['list_id']}/like")
    assert unlike.status_code == 200
    assert unlike.get_json() == {"liked": False, "like_count": 0}


def test_unauthenticated_list_comment_is_rejected(client, sample_data):
    response = client.post(
        f"/api/lists/{sample_data['list_id']}/comments",
        json={"body": "Great list."},
    )

    assert response.status_code == 401


def test_list_comments_can_be_posted_and_listed(visitor_client, sample_data):
    created = visitor_client.post(
        f"/api/lists/{sample_data['list_id']}/comments",
        json={"body": "Rear Window belongs first."},
    )
    assert created.status_code == 201
    comment = created.get_json()
    assert comment["body"] == "Rear Window belongs first."
    assert comment["list_id"] == sample_data["list_id"]

    listed = visitor_client.get(f"/api/lists/{sample_data['list_id']}/comments")
    assert listed.status_code == 200
    payload = listed.get_json()
    assert payload["total"] == 1
    assert payload["comments"][0]["id"] == comment["id"]
    assert payload["comments"][0]["like_count"] == 0
    assert payload["comments"][0]["liked_by_me"] is False


def test_list_comment_like_toggles(visitor_client, sample_data):
    created = visitor_client.post(
        f"/api/lists/{sample_data['list_id']}/comments",
        json={"body": "A sharp ranking."},
    )
    comment_id = created.get_json()["id"]

    like = visitor_client.post(f"/api/list-comments/{comment_id}/like")
    assert like.status_code == 200
    assert like.get_json() == {"liked": True, "like_count": 1}

    listed = visitor_client.get(f"/api/lists/{sample_data['list_id']}/comments")
    comment = listed.get_json()["comments"][0]
    assert comment["like_count"] == 1
    assert comment["liked_by_me"] is True


def test_activity_includes_list_likes_and_comments(visitor_client, sample_data):
    visitor_client.post(f"/api/lists/{sample_data['list_id']}/like")
    visitor_client.post(
        f"/api/lists/{sample_data['list_id']}/comments",
        json={"body": "Watch these in this order."},
    )

    response = visitor_client.get("/api/activity?limit=10")
    assert response.status_code == 200
    items = response.get_json()["items"]
    list_events = [item for item in items if item.get("list")]

    assert {item["type"] for item in list_events} == {"like", "comment"}
    for item in list_events:
        assert item["list"]["list_id"] == sample_data["list_id"]
        assert item["list"]["title"] == "Hitchcock in order"
        assert item["list"]["path"] == f"/lists/{sample_data['list_id']}"


def test_notifications_include_list_replies_and_comment_likes(client, sample_data):
    parent = ListComment(
        list_id=sample_data["list_id"],
        user_id=sample_data["visitor_id"],
        body="Start with Rear Window.",
    )
    db.session.add(parent)
    db.session.flush()
    reply = ListComment(
        list_id=sample_data["list_id"],
        user_id=sample_data["other_id"],
        body="Agreed.",
        parent_comment_id=parent.id,
    )
    like = ListCommentLike(
        user_id=sample_data["other_id"],
        comment_id=parent.id,
    )
    db.session.add_all([reply, like])
    db.session.commit()

    with client.session_transaction() as session:
        session["user_id"] = sample_data["visitor_id"]

    response = client.get("/api/notifications")
    assert response.status_code == 200
    items = response.get_json()["items"]
    types = {item["event_type"] for item in items}

    assert "list_reply" in types
    assert "list_comment_like" in types
    for item in items:
        if item["event_type"] in ("list_reply", "list_comment_like"):
            assert item["list_id"] == sample_data["list_id"]
            assert item["list_title"] == "Hitchcock in order"
            assert item["path"] == f"/lists/{sample_data['list_id']}"


def test_mark_read_accepts_list_notification_types(client, sample_data):
    parent = ListComment(
        list_id=sample_data["list_id"],
        user_id=sample_data["visitor_id"],
        body="Start with Rear Window.",
    )
    db.session.add(parent)
    db.session.flush()
    reply = ListComment(
        list_id=sample_data["list_id"],
        user_id=sample_data["other_id"],
        body="Agreed.",
        parent_comment_id=parent.id,
    )
    db.session.add(reply)
    db.session.commit()

    with client.session_transaction() as session:
        session["user_id"] = sample_data["visitor_id"]

    marked = client.post(
        "/api/notifications/mark_read",
        json={"events": [{"event_type": "list_reply", "event_id": reply.id}]},
    )
    assert marked.status_code == 200
    assert marked.get_json()["marked"] == 1

    notifications = client.get("/api/notifications").get_json()["items"]
    reply_item = next(
        item for item in notifications if item["event_type"] == "list_reply"
    )
    assert reply_item["read"] is True


def test_deleting_a_list_removes_likes(admin_client, sample_data):
    db.session.add(
        ListLike(
            user_id=sample_data["visitor_id"],
            list_id=sample_data["list_id"],
        )
    )
    db.session.commit()

    deleted = admin_client.delete(f"/api/lists/{sample_data['list_id']}")
    assert deleted.status_code == 200
    assert ListLike.query.filter_by(list_id=sample_data["list_id"]).count() == 0
    assert CuratedList.query.get(sample_data["list_id"]) is None
