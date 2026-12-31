/**
 * Canonical route for a review/article/list row — must match appendContinueReading + navigate().
 */
export function isListPost(post) {
  return post?.kind === 'list';
}

export function postFeedKey(post) {
  if (post == null || post.id == null) return '';
  return isListPost(post) ? `list-${post.id}` : `review-${post.id}`;
}

export function postKind(post) {
  if (post == null) return null;
  if (isListPost(post)) return 'list';
  const movieId = post.movieId ?? post.movie?.id;
  if (movieId != null && movieId !== '') return 'movieReview';
  return 'article';
}

export function pathForPost(post) {
  if (post == null) return '';
  const kind = postKind(post);
  if (kind === 'list') return `/lists/${post.id}`;
  if (kind === 'movieReview') {
    const movieId = post.movieId ?? post.movie?.id;
    return `/movies/${movieId}`;
  }
  return `/articles/${post.id}`;
}

export function normalizePath(path) {
  if (typeof path !== 'string') return '';
  return path.trim().replace(/\/+$/, '') || '';
}
