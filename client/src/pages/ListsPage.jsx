import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { StyledContainer, Button } from '@styles';
import { getJSON } from '@helper';
import { useAdmin } from '@hooks/useAdmin';
import listKind from '@features/lists/listKind';
import Loading from '@components/ui/Loading';
import SEOHead from '@components/sections/SEOHead';

const ListStack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  width: 100%;
`;

const ListCard = styled(Link)`
  display: block;
  padding: 1rem 1.1rem;
  border-radius: 8px;
  background: var(--background-secondary);
  color: inherit;
  text-decoration: none;

  &:hover {
    background: var(--background-tertiary);
  }

  h2 {
    margin: 0 0 0.35rem;
  }

  p {
    margin: 0.25rem 0 0;
  }
`;

const HeaderRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  width: 100%;
  margin-bottom: 1rem;
`;

function ListsPage() {
  const { isAdmin } = useAdmin();
  const [lists, setLists] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    getJSON('lists').then((data) => {
      if (cancelled) return;
      setLists(Array.isArray(data) ? data : []);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <SEOHead
        title="Lists"
        description="Curated movie lists and director lists."
        url="/lists"
      />
      <StyledContainer>
        <HeaderRow>
          <h1>Lists</h1>
          {isAdmin && (
            <Button as={Link} to="/lists/new">
              New list
            </Button>
          )}
        </HeaderRow>
        {loading ? (
          <Loading text="Loading lists" size="large" />
        ) : lists.length === 0 ? (
          <p>No lists yet.</p>
        ) : (
          <ListStack>
            {lists.map((list) => {
              const kind = listKind(list);
              return (
                <ListCard key={list.id} to={`/lists/${list.id}`}>
                  <h2>{list.title}</h2>
                  {list.description ? <p>{list.description}</p> : null}
                  <p>
                    {kind === 'directors'
                      ? 'Directors'
                      : kind === 'movies'
                        ? 'Movies'
                        : 'Empty list'}
                    {list.director?.name ? ` · ${list.director.name}` : ''}
                  </p>
                </ListCard>
              );
            })}
          </ListStack>
        )}
      </StyledContainer>
    </>
  );
}

export default ListsPage;
