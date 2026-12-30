const DEFAULT_LIST_BACKDROP = '/images/default-article.jpeg';

function directorBackdropUrl(director) {
  if (!director?.id || !director.backdrop) return null;
  return `/api/directors/${director.id}/backdrop/view?v=${encodeURIComponent(
    director.backdrop
  )}`;
}

export default function listCoverUrl(list) {
  const directorCover = directorBackdropUrl(list?.director);
  if (directorCover) return directorCover;

  const items = Array.isArray(list?.items) ? list.items : [];
  for (const item of items) {
    if (item.movie?.backdrop) return item.movie.backdrop;
    const itemDirectorCover = directorBackdropUrl(item.director);
    if (itemDirectorCover) return itemDirectorCover;
  }

  return DEFAULT_LIST_BACKDROP;
}
