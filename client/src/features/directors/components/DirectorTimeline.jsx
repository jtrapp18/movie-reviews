import { useState, useEffect } from 'react';
import styled from 'styled-components';
import { MovieCard } from '@features/movies';
import { getMovieRatingState, getMovieRatings } from '@helper';

/** Stack only when a 200px poster would leave too little room for the synopsis. */
const PHONE_LAYOUT = '599px';

const TimelineContainer = styled.div`
  position: relative;
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    bottom: 0;
    left: 28px;
    width: 2px;
    background: var(--border-subtle, rgba(0, 0, 0, 0.08));
  }

  @media (max-width: ${PHONE_LAYOUT}) {
    &::before {
      left: 22px;
    }
  }
`;

const TimelineItem = styled.div`
  display: grid;
  grid-template-columns: 56px minmax(0, 1fr);
  gap: 16px;
  align-items: center;

  @media (max-width: ${PHONE_LAYOUT}) {
    grid-template-columns: 44px minmax(0, 1fr);
    align-items: start;
  }
`;

const YearColumn = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  font-size: 0.85rem;
  color: var(--font-color-3);
  position: relative;
  z-index: 1;

  @media (max-width: ${PHONE_LAYOUT}) {
    padding-top: 2px;
  }
`;

const YearDot = styled.div`
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--primary);
  box-shadow: 0 0 0 3px rgba(0, 0, 0, 0.18);
`;

const ContentColumn = styled.div`
  display: flex;
  flex-direction: row;
  gap: 16px;
  align-items: flex-start;

  @media (max-width: ${PHONE_LAYOUT}) {
    flex-direction: column;
  }
`;

const MovieInfo = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 4px;
  min-width: 0;
  flex: 1;
  font-size: 0.95rem;
  color: var(--font-color-2);
`;

const MovieTitle = styled.h3`
  margin: 0;
  font-size: 1rem;
  color: var(--font-color-1);
`;

const PosterFrame = styled.div`
  flex-shrink: 0;
  order: -1;

  @media (max-width: ${PHONE_LAYOUT}) {
    order: 0;
    width: 100%;

    article {
      width: 100%;
      height: auto;
      aspect-ratio: 200 / 280;
    }
  }
`;

function DirectorTimeline({ movies }) {
  const [ratingsMap, setRatingsMap] = useState({});

  useEffect(() => {
    const fetchRatings = async () => {
      if (!movies || !movies.length) {
        setRatingsMap({});
        return;
      }

      const ratings = await getMovieRatings(movies);
      setRatingsMap(ratings);
    };

    fetchRatings();
  }, [movies]);

  if (!movies || !movies.length) return null;

  const sorted = [...movies].sort((a, b) => {
    const aDate = a.releaseDate || '';
    const bDate = b.releaseDate || '';
    return aDate.localeCompare(bDate);
  });

  return (
    <TimelineContainer>
      {sorted.map((movie, idx) => {
        const year = (movie.releaseDate || '').slice(0, 4) || '—';
        const overview =
          movie.overview && movie.overview.length > 180
            ? `${movie.overview.slice(0, 180)}…`
            : movie.overview || 'No synopsis available.';

        const { rating, hasReview, isPersisted, movieWithCorrectId } =
          getMovieRatingState(movie, ratingsMap);

        return (
          <TimelineItem key={movieWithCorrectId.id || movie.externalId || idx}>
            <YearColumn>
              <YearDot />
              <span>{year}</span>
            </YearColumn>
            <ContentColumn>
              <MovieInfo>
                <MovieTitle>{movie.title}</MovieTitle>
                <p style={{ margin: 0 }}>{overview}</p>
              </MovieInfo>
              <PosterFrame>
                <MovieCard
                  movie={movieWithCorrectId}
                  rating={rating}
                  hasReview={hasReview}
                  isPersisted={isPersisted}
                />
              </PosterFrame>
            </ContentColumn>
          </TimelineItem>
        );
      })}
    </TimelineContainer>
  );
}

export default DirectorTimeline;
