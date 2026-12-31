import { useState, useEffect } from 'react';
import { CardContainer } from '@styles';
import { MovieCard } from '@features/movies';
import MotionWrapper from '@styles/MotionWrapper';
import Carousel from '@components/sections/Carousel';
import Loading from '@components/ui/Loading';
import { getMovieRatingState, getMovieRatings } from '@helper';

function Movies({
  showMovies,
  cardSize = 'default',
  /** false when carousel is inside a sidebar/column (full-bleed math uses wrong containing width). */
  carouselFullBleed = true,
}) {
  const [ratingsMap, setRatingsMap] = useState({});

  useEffect(() => {
    const fetchRatings = async () => {
      const ratings = await getMovieRatings(showMovies);
      setRatingsMap(ratings);
    };
    fetchRatings();
  }, [showMovies]);

  // Handle null or undefined showMovies
  if (!showMovies || !Array.isArray(showMovies)) {
    return (
      <CardContainer>
        <Loading text="Loading movies" compact={true} />
      </CardContainer>
    );
  }

  return (
    <CardContainer>
      <Carousel noResultsMessage="No movies found" fullBleed={carouselFullBleed}>
        {showMovies.map((movie, index) => {
          const { rating, hasReview, isPersisted, movieWithCorrectId } =
            getMovieRatingState(movie, ratingsMap);

          return (
            <MotionWrapper key={movie.title} index={index}>
              <div
                style={{
                  margin: '0',
                  width: cardSize === 'small' ? '150px' : '200px',
                  height: '100%',
                  flexShrink: 0,
                }}
              >
                <MovieCard
                  movie={movieWithCorrectId}
                  rating={rating}
                  hasReview={hasReview}
                  isPersisted={isPersisted}
                  size={cardSize}
                />
              </div>
            </MotionWrapper>
          );
        })}
      </Carousel>
    </CardContainer>
  );
}

export default Movies;
