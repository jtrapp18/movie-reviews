function listKind(list) {
  const first = list?.items?.[0];
  if (!first) return null;
  if (first.movieId != null) return 'movies';
  if (first.directorId != null) return 'directors';
  return null;
}

export default listKind;
