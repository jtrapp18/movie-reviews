import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { MovieCard } from '@features/movies';
import { DirectorCard } from '@features/directors';
import { MediaCardGrid, MediaCardCell } from '@styles';
import { getMovieRatings } from '@helper';
import listKind from '../listKind';

const RankedCell = styled(MediaCardCell)`
  flex-direction: column;
  align-items: center;
  gap: 0.4rem;
`;

const Rank = styled.span`
  font-weight: 700;
  color: var(--font-color-1);
`;

function movieRatingData(movie, ratingsMap) {
  if (!movie) return undefined;
  return movie.externalId ? ratingsMap[movie.externalId] : ratingsMap[movie.id];
}

function ListItems({ list }) {
  const navigate = useNavigate();
  const kind = listKind(list);
  const items = Array.isArray(list?.items) ? list.items : [];
  const movies = useMemo(
    () =>
      (Array.isArray(list?.items) ? list.items : [])
        .map((item) => item.movie)
        .filter(Boolean),
    [list]
  );
  const [ratingsMap, setRatingsMap] = useState({});

  useEffect(() => {
    let cancelled = false;

    const fetchRatings = async () => {
      if (movies.length === 0) {
        setRatingsMap({});
        return;
      }

      const ratings = await getMovieRatings(movies);
      if (!cancelled) setRatingsMap(ratings);
    };

    fetchRatings();
    return () => {
      cancelled = true;
    };
  }, [movies]);

  if (items.length === 0) {
    return <p>This list has no items yet.</p>;
  }

  return (
    <MediaCardGrid>
      {items.map((item) => {
        const movieData = movieRatingData(item.movie, ratingsMap);
        const rating = movieData?.rating ?? null;
        const hasReview = Boolean(movieData);
        const localId = movieData?.local_id;
        const movieWithCorrectId =
          item.movie && localId ? { ...item.movie, id: localId } : item.movie;

        return (
          <RankedCell key={item.id}>
            <Rank>{item.position}</Rank>
            {kind === 'directors' && item.director ? (
              <DirectorCard
                director={item.director}
                onClick={() => navigate(`/directors/${item.director.id}`)}
              />
            ) : null}
            {kind === 'movies' && movieWithCorrectId ? (
              <MovieCard
                movie={movieWithCorrectId}
                rating={rating}
                hasReview={hasReview}
                fillGridCell
              />
            ) : null}
          </RankedCell>
        );
      })}
    </MediaCardGrid>
  );
}

export default ListItems;
