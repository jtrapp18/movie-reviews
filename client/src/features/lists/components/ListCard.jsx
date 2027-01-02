import { Link } from 'react-router-dom';
import styled from 'styled-components';
import listKind from '../listKind';

const FALLBACK_IMAGE = '/images/card-backdrop.jpeg';

const Card = styled(Link)`
  display: grid;
  grid-template-rows: 18% 18% 20% 32% 12%;
  width: 100%;
  height: 280px;
  padding: 0.85rem 1rem 0.7rem;
  border-radius: 10px;
  background: ${({ $onPanel }) =>
    $onPanel ? 'var(--background)' : 'var(--background-secondary)'};
  border: ${({ $onPanel }) =>
    $onPanel ? '1px solid var(--border)' : '1px solid transparent'};
  color: inherit;
  text-decoration: none;
  box-sizing: border-box;
  overflow: hidden;

  &:hover {
    background: var(--background-tertiary);
  }
`;

const HeaderSlot = styled.div`
  display: flex;
  align-items: center;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
`;

const DirectorRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.65rem;
  min-width: 0;
  width: 100%;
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
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const Title = styled.h2`
  margin: 0;
  min-height: 0;
  font-size: 1.15rem;
  line-height: 1.25;
  color: var(--font-color-1);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const Description = styled.p`
  margin: 0;
  min-height: 0;
  color: var(--font-color-2);
  font-size: 0.9rem;
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const ThumbRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 0;
  overflow: hidden;
`;

const Thumb = styled.img`
  width: 3.4rem;
  height: min(5.1rem, 100%);
  object-fit: cover;
  border-radius: 4px;
  flex: 0 0 auto;
  background: var(--background);
`;

const Count = styled.span`
  display: flex;
  align-items: flex-end;
  min-height: 0;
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
      <HeaderSlot>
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
      </HeaderSlot>

      <Title>{list.title}</Title>
      <Description>{list.description || ''}</Description>

      <ThumbRow>
        {thumbs.map((item) => (
          <Thumb key={item.id} src={itemImage(item)} alt="" />
        ))}
      </ThumbRow>

      <Count>
        {items.length} {items.length === 1 ? 'item' : 'items'}
      </Count>
    </Card>
  );
}

export default ListCard;
