import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import styled from 'styled-components';
import { StyledContainer, Button } from '@styles';
import { getJSON } from '@helper';
import { useAdmin } from '@hooks/useAdmin';
import ListItems from '@features/lists/components/ListItems';
import Loading from '@components/ui/Loading';
import SEOHead from '@components/sections/SEOHead';

const HeaderRow = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  width: 100%;
`;

const DirectorBanner = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 0.7rem;
  margin: 0.35rem 0 0.6rem;
  color: inherit;
  text-decoration: none;
`;

const DirectorPhoto = styled.img`
  width: 3rem;
  height: 3rem;
  border-radius: 50%;
  object-fit: cover;
`;

const DirectorCopy = styled.span`
  display: flex;
  flex-direction: column;
`;

const Eyebrow = styled.span`
  font-size: 0.72rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--font-color-2);
`;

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

  if (loading) {
    return (
      <StyledContainer>
        <Loading text="Loading list" size="large" />
      </StyledContainer>
    );
  }

  if (missing || !list) {
    return (
      <StyledContainer>
        <h1>List not found</h1>
      </StyledContainer>
    );
  }

  return (
    <>
      <SEOHead
        title={list.title}
        description={list.description || list.title}
        url={`/lists/${list.id}`}
      />
      <StyledContainer>
        <HeaderRow>
          <div>
            <h1>{list.title}</h1>
            {list.director?.name ? (
              <DirectorBanner to={`/directors/${list.director.id}`}>
                <DirectorPhoto
                  src={list.director.coverPhoto || '/images/card-backdrop.jpeg'}
                  alt=""
                />
                <DirectorCopy>
                  <Eyebrow>For</Eyebrow>
                  <strong>{list.director.name}</strong>
                </DirectorCopy>
              </DirectorBanner>
            ) : null}
            {list.description ? <p>{list.description}</p> : null}
          </div>
          {isAdmin && (
            <Button as={Link} to={`/lists/${list.id}/edit`}>
              Edit list
            </Button>
          )}
        </HeaderRow>
        <ListItems list={list} />
      </StyledContainer>
    </>
  );
}

export default ListDetail;
