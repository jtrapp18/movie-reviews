import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { getJSON } from '@helper';
import { useAdmin } from '@hooks/useAdmin';
import listKind from '@features/lists/listKind';
import ListCard from '@features/lists/components/ListCard';
import SearchHeroBanner from '@components/sections/SearchHeroBanner';
import { SearchPageFrame } from '@features/movies';
import { CardContainer, Button } from '@styles';
import SEOHead from '@components/sections/SEOHead';

const ListsGridSection = styled.div`
  width: 100%;
  max-width: 100%;
  padding: 0 20px 24px;
  box-sizing: border-box;
`;

const ListGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1rem;
  width: 100%;
`;

const AddButtonContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
  margin: 2% auto 20px auto;
  flex-wrap: wrap;
`;

const LIST_FILTERS = ['Movies', 'Directors'];

function ListsPage() {
  const navigate = useNavigate();
  const { isAdmin } = useAdmin();
  const [lists, setLists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [kindFilter, setKindFilter] = useState(null);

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

  const filteredLists = useMemo(() => {
    const needle = searchQuery.trim().toLowerCase();
    return lists.filter((list) => {
      const kind = listKind(list);
      if (kindFilter === 'Movies' && kind !== 'movies') return false;
      if (kindFilter === 'Directors' && kind !== 'directors') return false;
      if (!needle) return true;
      const haystack = `${list.title || ''} ${list.description || ''} ${
        list.director?.name || ''
      }`.toLowerCase();
      return haystack.includes(needle);
    });
  }, [lists, searchQuery, kindFilter]);

  return (
    <>
      <SEOHead
        title="Lists"
        description="Curated movie lists and director lists."
        url="/lists"
      />
      <SearchPageFrame
        title={null}
        subtitle={null}
        searchPlaceholder="Search lists by title or description..."
        onSearch={(value) => setSearchQuery(value)}
        searchValue={searchQuery}
        onSearchValueChange={setSearchQuery}
        isLoading={loading}
        loadingText="Loading lists"
        showHeader={false}
        heroSearchPrimaryBand
        heroBandBackgroundImage="/images/spotlight.webp"
        searchBarVariant="hero"
        hero={
          <SearchHeroBanner
            title="Lists"
            subtitle="Curated movies and directors, in order."
          />
        }
        heroBandFooter={
          <SearchHeroBanner
            buttonLabels={LIST_FILTERS}
            showDivider={false}
            activeButton={kindFilter}
            onButtonClick={(label) =>
              setKindFilter((current) => (current === label ? null : label))
            }
          />
        }
      >
        <CardContainer>
          <ListsGridSection>
            {isAdmin && (
              <AddButtonContainer>
                <Button type="button" onClick={() => navigate('/lists/new')}>
                  + Add New List
                </Button>
              </AddButtonContainer>
            )}
            {filteredLists.length > 0 ? (
              <ListGrid>
                {filteredLists.map((list) => (
                  <ListCard key={list.id} list={list} />
                ))}
              </ListGrid>
            ) : (
              <p>No lists match your search.</p>
            )}
          </ListsGridSection>
        </CardContainer>
      </SearchPageFrame>
    </>
  );
}

export default ListsPage;
