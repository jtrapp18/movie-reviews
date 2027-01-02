import { useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { MediaCard, CardContent, CardOverlay, CardDate } from '@styles/cards';
import { useAdmin } from '@hooks/useAdmin';
import useCrudStateDB from '@hooks/useCrudStateDB';
import { RatingOverlay } from '@features/reviews';
import { prefetchEntity } from '@features/cache/prefetchEntity';
import { useToast } from '@context/toastContext';
import ConfirmModal from '@components/feedback/ConfirmModal';
import styled from 'styled-components';

const MetadataContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const InProgressBadge = styled.div`
  position: absolute;
  top: 8px;
  left: 8px;
  z-index: 2;
  padding: 3px 8px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.72);
  color: #f8f9fa;
  font-size: 0.68rem;
  font-weight: 600;
  letter-spacing: 0.03em;
`;

const CardPrimaryLine = styled.div`
  font-size: clamp(0.66rem, 1.65vw, 0.74rem);
  font-weight: 500;
  letter-spacing: 0.02em;
  color: var(--card-font);
  opacity: 0.78;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.9);
  text-align: center;
  width: 100%;

  ${({ $isTitle }) =>
    $isTitle
      ? `
    letter-spacing: 0.06em;
    opacity: 0.86;
  `
      : ''}
`;

function MovieCard({
  movie,
  rating = null,
  hasReview = false,
  isPersisted = false,
  clickable = true,
  size = 'default',
  fillGridCell = false,
  /** When set (e.g. Search Movies), overrides default navigate / admin create flow */
  onMovieClick = null,
}) {
  const { originalLanguage, originalTitle, overview, title, releaseDate, coverPhoto } =
    movie;
  const directorName =
    typeof movie?.director === 'object' ? movie.director?.name : movie?.director;
  const year = releaseDate ? String(releaseDate).slice(0, 4) : '';
  const titleWithYear = year ? `${title} (${year})` : title;

  const navigate = useNavigate();
  const { setMovies } = useOutletContext();
  const { isAdmin } = useAdmin();
  const { addItem } = useCrudStateDB(setMovies, 'movies');
  const { showToast } = useToast();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [creating, setCreating] = useState(false);

  const handleClick = () => {
    if (typeof onMovieClick === 'function') {
      onMovieClick(movie);
      return;
    }

    if (hasReview) {
      navigate(`/movies/${movie.id}`);
      return;
    }

    if (isAdmin && isPersisted) {
      navigate(`/movies/${movie.id}`);
      return;
    }

    if (!isAdmin) {
      showToast(`No reviews available for "${title}".`);
      return;
    }

    setConfirmOpen(true);
  };

  const handleConfirmCreate = async () => {
    setCreating(true);
    try {
      const newId = await addItem({ ...movie });
      if (!newId) {
        showToast(`Could not start a review for "${title}".`);
        return;
      }
      setConfirmOpen(false);
      navigate(`/movies/${newId}`);
    } finally {
      setCreating(false);
    }
  };

  const cardStyle = size === 'small' ? { zoom: 0.7 } : undefined;

  return (
    <>
      <MediaCard
        $fillGridCell={fillGridCell}
        onClick={clickable ? handleClick : undefined}
        onMouseEnter={() => {
          if (movie?.id != null) {
            prefetchEntity('movieReview', 'movies', movie.id);
          }
        }}
        style={cardStyle}
      >
        <img src={coverPhoto} alt={`${title} poster`} />

        {isAdmin && isPersisted && !hasReview ? (
          <InProgressBadge>In progress</InProgressBadge>
        ) : null}

        {directorName ? <CardDate>{directorName}</CardDate> : null}

        <CardContent>
          {/* Title intentionally hidden for this card style */}
          <CardPrimaryLine $isTitle>{titleWithYear}</CardPrimaryLine>
          {rating ? <RatingOverlay rating={rating} /> : null}
        </CardContent>

        <CardOverlay>
          <MetadataContainer>
            <p>
              <b>Original Title:</b> {originalTitle}
            </p>
            <p>
              <b>Original Language:</b> {originalLanguage}
            </p>
          </MetadataContainer>
          <p>{overview || 'No overview available'}</p>
        </CardOverlay>
      </MediaCard>
      <ConfirmModal
        isOpen={confirmOpen}
        onClose={() => {
          if (!creating) setConfirmOpen(false);
        }}
        onConfirm={handleConfirmCreate}
        title="Add a review"
        message={`Do you want to add a review for "${title}"?`}
        confirmLabel="Add review"
        confirming={creating}
      />
    </>
  );
}

export default MovieCard;
