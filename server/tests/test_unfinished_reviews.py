"""API tests for unfinished movie reviews."""


def test_ratings_include_unfinished_movies(client, sample_data):
    response = client.post(
        "/api/movie-ratings",
        json={
            "external_ids": [
                sample_data["published_external_id"],
                sample_data["unfinished_external_id"],
            ]
        },
    )

    assert response.status_code == 200
    payload = response.get_json()
    published = payload[str(sample_data["published_external_id"])]
    unfinished = payload[str(sample_data["unfinished_external_id"])]

    assert published["local_id"] == sample_data["published_id"]
    assert published["has_review"] is True
    assert published["rating"] == 6
    assert unfinished["local_id"] == sample_data["unfinished_id"]
    assert unfinished["has_review"] is False
    assert unfinished["rating"] is None


def test_bulk_ratings_include_unfinished_movies(client, sample_data):
    response = client.post(
        "/api/movie-ratings-bulk",
        json={
            "local_ids": [sample_data["unfinished_id"]],
            "external_ids": [sample_data["published_external_id"]],
        },
    )

    assert response.status_code == 200
    payload = response.get_json()
    unfinished = payload[str(sample_data["unfinished_id"])]
    published = payload[str(sample_data["published_external_id"])]

    assert unfinished["has_review"] is False
    assert unfinished["local_id"] == sample_data["unfinished_id"]
    assert published["has_review"] is True


def test_create_movie_returns_existing_record(client, sample_data):
    response = client.post(
        "/api/movies",
        json={
            "external_id": sample_data["unfinished_external_id"],
            "title": "Unfinished Movie",
            "original_title": "Unfinished Movie",
            "original_language": "en",
            "overview": "Unfinished Movie overview",
            "release_date": "2001-01-01",
            "cover_photo": "https://example.com/poster.jpg",
        },
    )

    assert response.status_code == 200
    payload = response.get_json()
    assert payload["id"] == sample_data["unfinished_id"]


def test_public_movie_list_hides_unfinished_movies(client, sample_data):
    response = client.get("/api/movies")

    assert response.status_code == 200
    movies = response.get_json()
    movie_ids = {movie["id"] for movie in movies}
    assert sample_data["published_id"] in movie_ids
    assert sample_data["unfinished_id"] not in movie_ids
    published = next(
        movie for movie in movies if movie["id"] == sample_data["published_id"]
    )
    assert published["reviews"]
    assert published["reviews"][0]["rating"] == 6
    assert "review_text" not in published["reviews"][0]


def test_review_list_omits_full_review_text(client, sample_data):
    response = client.get("/api/reviews")

    assert response.status_code == 200
    reviews = response.get_json()
    assert reviews
    assert "review_text" not in reviews[0]
    assert "comments" not in reviews[0]
    assert reviews[0]["movie"]["title"] == "Published Movie"


def test_director_list_keeps_movies_without_review_bodies(client, sample_data):
    response = client.get("/api/directors")

    assert response.status_code == 200
    directors = response.get_json()
    hitchcock = next(
        director
        for director in directors
        if director["id"] == sample_data["director_id"]
    )
    movie_ids = {movie["id"] for movie in hitchcock.get("movies") or []}
    assert sample_data["published_id"] in movie_ids
    assert sample_data["unfinished_id"] not in movie_ids
    published = next(
        movie
        for movie in hitchcock["movies"]
        if movie["id"] == sample_data["published_id"]
    )
    assert published["reviews"][0]["rating"] == 6
    assert "review_text" not in published["reviews"][0]
    assert "reviews" not in hitchcock


def test_admin_movie_list_includes_unfinished_movies(admin_client, sample_data):
    response = admin_client.get("/api/movies")

    assert response.status_code == 200
    movie_ids = {movie["id"] for movie in response.get_json()}
    assert sample_data["published_id"] in movie_ids
    assert sample_data["unfinished_id"] in movie_ids


def test_public_unfinished_movie_detail_is_hidden(client, sample_data):
    response = client.get(f"/api/movies/{sample_data['unfinished_id']}")

    assert response.status_code == 404


def test_admin_unfinished_movie_detail_is_available(admin_client, sample_data):
    response = admin_client.get(f"/api/movies/{sample_data['unfinished_id']}")

    assert response.status_code == 200
    payload = response.get_json()
    assert payload["id"] == sample_data["unfinished_id"]
    assert payload["reviews"] == []


def test_public_director_movies_hide_unfinished(client, sample_data):
    response = client.get(f"/api/directors/{sample_data['director_id']}")

    assert response.status_code == 200
    movie_ids = {movie["id"] for movie in response.get_json().get("movies") or []}
    assert sample_data["published_id"] in movie_ids
    assert sample_data["unfinished_id"] not in movie_ids


def test_admin_director_movies_include_unfinished(admin_client, sample_data):
    response = admin_client.get(f"/api/directors/{sample_data['director_id']}")

    assert response.status_code == 200
    movie_ids = {movie["id"] for movie in response.get_json().get("movies") or []}
    assert sample_data["published_id"] in movie_ids
    assert sample_data["unfinished_id"] in movie_ids


def test_sitemap_omits_unfinished_movies(client, sample_data):
    response = client.get("/sitemap.xml")

    assert response.status_code == 200
    body = response.get_data(as_text=True)
    assert f"/movies/{sample_data['published_id']}" in body
    assert f"/movies/{sample_data['unfinished_id']}" not in body


def test_admin_can_delete_unfinished_movie(admin_client, sample_data):
    response = admin_client.delete(f"/api/movies/{sample_data['unfinished_id']}/delete")

    assert response.status_code == 200
    follow_up = admin_client.get(f"/api/movies/{sample_data['unfinished_id']}")
    assert follow_up.status_code == 404
