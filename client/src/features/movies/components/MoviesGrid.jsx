import { useState, useEffect } from 'react';
import { MovieCard } from '@features/movies';
import { getMovieRatingState, getMovieRatings } from '@helper';
import { MediaCardGrid, MediaCardCell } from '@styles';

const MoviesGrid = ({ movies, onMovieClick }) => {
  const [ratingsMap, setRatingsMap] = useState({});
  const [, setLoading] = useState(true);

  useEffect(() => {
    const fetchRatings = async () => {
      if (!movies || movies.length === 0) {
        setLoading(false);
        return;
      }

      const ratings = await getMovieRatings(movies);
      setRatingsMap(ratings);
      setLoading(false);
    };

    fetchRatings();
  }, [movies]);

  return (
    <MediaCardGrid>
      {movies.map((movie) => {
        const { rating, hasReview, isPersisted, movieWithCorrectId } =
          getMovieRatingState(movie, ratingsMap);

        return (
          <MediaCardCell key={movie.externalId || movie.id}>
            <MovieCard
              movie={movieWithCorrectId}
              rating={rating}
              hasReview={hasReview}
              isPersisted={isPersisted}
              fillGridCell
              onMovieClick={onMovieClick}
            />
          </MediaCardCell>
        );
      })}
    </MediaCardGrid>
  );
};

export default MoviesGrid;
