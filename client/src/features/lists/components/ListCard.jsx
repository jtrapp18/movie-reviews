import { Link } from 'react-router-dom';
import styled from 'styled-components';
import listKind from '../listKind';

const FALLBACK_IMAGE = '/images/card-backdrop.jpeg';

const Card = styled(Link)`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  width: 100%;
  padding: 1rem;
  border-radius: 10px;
  background: ${({ $onPanel }) =>
    $onPanel ? 'var(--background)' : 'var(--background-secondary)'};
  border: ${({ $onPanel }) =>
    $onPanel ? '1px solid var(--border)' : '1px solid transparent'};
  color: inherit;
  text-decoration: none;
  box-sizing: border-box;

  &:hover {
    background: var(--background-tertiary);
  }
`;

const DirectorRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.65rem;
`;

const DirectorPhoto = styled.img`
  width: 2.4rem;
  height: 2.4rem;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
`;

const DirectorLabel = styled.div`
  display: flex;
  flex-direction: column;
  min-width: 0;
`;

const Eyebrow = styled.span`
  font-size: 0.72rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--font-color-2);
`;

const DirectorName = styled.span`
  font-weight: 700;
  color: var(--font-color-1);
`;

const Title = styled.h2`
  margin: 0;
  font-size: 1.15rem;
  color: var(--font-color-1);
`;

const Description = styled.p`
  margin: 0;
  color: var(--font-color-2);
`;

const ThumbRow = styled.div`
  display: flex;
  gap: 0.4rem;
  overflow: hidden;
`;

const Thumb = styled.img`
  width: 3.4rem;
  height: 5.1rem;
  object-fit: cover;
  border-radius: 4px;
  flex: 0 0 auto;
  background: var(--background);
`;

const Count = styled.span`
  font-size: 0.85rem;
  color: var(--font-color-2);
`;

function itemImage(item) {
  return item?.movie?.coverPhoto || item?.director?.coverPhoto || FALLBACK_IMAGE;
}

function ListCard({ list, hideDirector = false, onPanel = false }) {
  const kind = listKind(list);
  const items = Array.isArray(list.items) ? list.items : [];
  const thumbs = items.slice(0, 5);
  const director = list.director;
  const showDirector = Boolean(director?.name) && !hideDirector;

  return (
    <Card to={`/lists/${list.id}`} $onPanel={onPanel}>
      {showDirector ? (
        <DirectorRow>
          <DirectorPhoto src={director.coverPhoto || FALLBACK_IMAGE} alt="" />
          <DirectorLabel>
            <Eyebrow>For</Eyebrow>
            <DirectorName>{director.name}</DirectorName>
          </DirectorLabel>
        </DirectorRow>
      ) : (
        <Eyebrow>{kind === 'directors' ? 'Directors' : 'Movies'}</Eyebrow>
      )}

      <Title>{list.title}</Title>
      {list.description ? <Description>{list.description}</Description> : null}

      {thumbs.length > 0 ? (
        <ThumbRow>
          {thumbs.map((item) => (
            <Thumb key={item.id} src={itemImage(item)} alt="" />
          ))}
        </ThumbRow>
      ) : null}

      <Count>
        {items.length} {items.length === 1 ? 'item' : 'items'}
      </Count>
    </Card>
  );
}

export default ListCard;
