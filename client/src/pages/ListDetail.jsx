import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import styled from 'styled-components';
import { StyledContainer, Button } from '@styles';
import { getJSON } from '@helper';
import { useAdmin } from '@hooks/useAdmin';
import ListItems from '@features/lists/components/ListItems';
import listKind from '@features/lists/listKind';
import SEOHead from '@components/sections/SEOHead';
import { CoverHeader } from '@features/reviews';
import EntityDetailState from '@components/layout/EntityDetailState';
import { DetailContentCard } from '@components/layout/detailPageStyles';

const DEFAULT_LIST_BACKDROP = '/images/default-article.jpeg';

const ListBody = styled.div`
  width: 100%;
  padding: 16px 20px 20px;
  box-sizing: border-box;
`;

const Description = styled.p`
  margin: 0 0 1rem;
  line-height: 1.5;
`;

const ActionsRow = styled.div`
  display: flex;
  justify-content: flex-end;
  margin-bottom: 0.75rem;
`;

function directorBackdropUrl(director) {
  if (!director?.id || !director.backdrop) return null;
  return `/api/directors/${director.id}/backdrop/view?v=${encodeURIComponent(
    director.backdrop
  )}`;
}

function listCoverUrl(list) {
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

function ListDetail() {
  const { id } = useParams();
  const { isAdmin } = useAdmin();
  const [list, setList] = useState(null);
  const [loading, setLoading] = useState(true);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getJSON('lists', id).then((data) => {
      if (cancelled) return;
      if (!data || data.error) {
        setMissing(true);
        setList(null);
      } else {
        setMissing(false);
        setList(data);
      }
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const kind = listKind(list);
  const directorName = list?.director?.name;
  const subtitle = directorName
    ? directorName
    : kind === 'directors'
      ? 'Directors'
      : kind === 'movies'
        ? 'Movies'
        : null;

  return (
    <EntityDetailState
      loading={loading}
      loadingText="Loading list"
      missing={missing || (!loading && !list)}
      missingMessage="List not found"
    >
      {list && (
        <>
          <SEOHead
            title={list.title}
            description={list.description || list.title}
            image={listCoverUrl(list)}
            url={`/lists/${list.id}`}
          />
          <StyledContainer>
            <DetailContentCard>
              <CoverHeader
                imageUrl={listCoverUrl(list)}
                pretitle="A James Trapp List"
                title={list.title}
                subtitle={subtitle}
                subtitleLink={
                  list.director?.id ? `/directors/${list.director.id}` : null
                }
              />
              <ListBody>
                {isAdmin && (
                  <ActionsRow>
                    <Button as={Link} to={`/lists/${list.id}/edit`}>
                      Edit list
                    </Button>
                  </ActionsRow>
                )}
                {list.description ? (
                  <Description>{list.description}</Description>
                ) : null}
                <ListItems list={list} />
              </ListBody>
            </DetailContentCard>
          </StyledContainer>
        </>
      )}
    </EntityDetailState>
  );
}

export default ListDetail;
