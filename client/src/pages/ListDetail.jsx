import { useContext, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import styled from 'styled-components';
import { StyledContainer, Button } from '@styles';
import { getJSON } from '@helper';
import { useAdmin } from '@hooks/useAdmin';
import ListItems from '@features/lists/components/ListItems';
import listKind from '@features/lists/listKind';
import SEOHead from '@components/sections/SEOHead';
import { CoverHeader, LikeButton } from '@features/reviews';
import EntityDetailState from '@components/layout/EntityDetailState';
import Breadcrumbs from '@components/ui/Breadcrumbs';
import {
  DetailContentCard,
  DetailBelowFold,
  LikeBar,
} from '@components/layout/detailPageStyles';
import listCoverUrl from '@features/lists/listCoverUrl';
import { CommentList } from '@features/comments';
import { UserContext } from '@context/userProvider';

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

function ListDetail() {
  const { id } = useParams();
  const { isAdmin } = useAdmin();
  const { user } = useContext(UserContext);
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
            <Breadcrumbs
              items={[{ label: 'Lists', to: '/lists' }, { label: list.title }]}
            />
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
              <LikeBar>
                <LikeButton
                  type="list"
                  id={list.id}
                  likeCount={list.likeCount ?? 0}
                  likedByMe={list.likedByMe ?? false}
                  disabled={!user}
                  onUpdate={(liked, likeCount) => {
                    setList((prev) =>
                      prev ? { ...prev, likedByMe: liked, likeCount } : prev
                    );
                  }}
                />
              </LikeBar>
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
            <DetailBelowFold>
              <CommentList listId={list.id} />
            </DetailBelowFold>
          </StyledContainer>
        </>
      )}
    </EntityDetailState>
  );
}

export default ListDetail;
