export function getMovieRatingState(movie, ratingsMap = {}) {
  const movieData = movie?.externalId
    ? ratingsMap[movie.externalId]
    : ratingsMap[movie?.id];
  const localId = movieData?.local_id ?? movieData?.localId ?? null;
  const hasReviewFlag = movieData?.has_review ?? movieData?.hasReview;
  const hasReview =
    typeof hasReviewFlag === 'boolean'
      ? hasReviewFlag
      : Boolean(movieData) ||
        (Array.isArray(movie?.reviews) && movie.reviews.length > 0);
  const isPersisted = Boolean(localId) || Array.isArray(movie?.reviews) || hasReview;

  return {
    rating: movieData?.rating ?? null,
    hasReview,
    localId,
    isPersisted,
    movieWithCorrectId: localId ? { ...movie, id: localId } : movie,
  };
}
