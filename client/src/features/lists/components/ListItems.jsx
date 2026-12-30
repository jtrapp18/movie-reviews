import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { MovieCard } from '@features/movies';
import { DirectorCard } from '@features/directors';
import { MediaCardGrid, MediaCardCell } from '@styles';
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

function ListItems({ list }) {
  const navigate = useNavigate();
  const kind = listKind(list);
  const items = Array.isArray(list?.items) ? list.items : [];

  if (items.length === 0) {
    return <p>This list has no items yet.</p>;
  }

  return (
    <MediaCardGrid>
      {items.map((item) => (
        <RankedCell key={item.id}>
          <Rank>{item.position}</Rank>
          {kind === 'directors' && item.director ? (
            <DirectorCard
              director={item.director}
              onClick={() => navigate(`/directors/${item.director.id}`)}
            />
          ) : null}
          {kind === 'movies' && item.movie ? (
            <MovieCard movie={item.movie} fillGridCell />
          ) : null}
        </RankedCell>
      ))}
    </MediaCardGrid>
  );
}

export default ListItems;
