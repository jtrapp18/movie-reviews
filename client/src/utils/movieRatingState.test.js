import test from 'node:test';
import assert from 'node:assert/strict';
import { getMovieRatingState } from './movieRatingState.js';

test('treats a persisted movie without a review as resumable', () => {
  const movie = { id: 55, externalId: 202, title: 'Unfinished Movie' };
  const ratingsMap = {
    202: { local_id: 55, rating: null, has_review: false },
  };

  const state = getMovieRatingState(movie, ratingsMap);

  assert.equal(state.hasReview, false);
  assert.equal(state.isPersisted, true);
  assert.equal(state.localId, 55);
  assert.equal(state.movieWithCorrectId.id, 55);
});

test('treats a reviewed movie as published', () => {
  const movie = { id: 44, externalId: 101, title: 'Published Movie' };
  const ratingsMap = {
    101: { local_id: 44, rating: 6, has_review: true },
  };

  const state = getMovieRatingState(movie, ratingsMap);

  assert.equal(state.hasReview, true);
  assert.equal(state.isPersisted, true);
  assert.equal(state.rating, 6);
  assert.equal(state.movieWithCorrectId.id, 44);
});

test('treats a library movie with an empty reviews list as persisted', () => {
  const movie = { id: 55, title: 'Unfinished Movie', reviews: [] };

  const state = getMovieRatingState(movie, {});

  assert.equal(state.hasReview, false);
  assert.equal(state.isPersisted, true);
  assert.equal(state.movieWithCorrectId.id, 55);
});

test('treats a TMDb-only movie as not persisted', () => {
  const movie = { id: 202, externalId: 202, title: 'New Movie' };

  const state = getMovieRatingState(movie, {});

  assert.equal(state.hasReview, false);
  assert.equal(state.isPersisted, false);
  assert.equal(state.movieWithCorrectId.id, 202);
});
