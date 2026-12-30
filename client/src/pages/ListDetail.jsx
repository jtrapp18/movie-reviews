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
              <p>
                <Link to={`/directors/${list.director.id}`}>{list.director.name}</Link>
              </p>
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
