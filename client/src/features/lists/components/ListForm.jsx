import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import styled from 'styled-components';
import { StyledForm } from '@styles';
import { Button, DeleteButton } from '@styles';
import { camelToSnake, snakeToCamel } from '@helper';
import { useAdmin } from '@hooks/useAdmin';

const ChoiceRow = styled.div`
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
`;

const ChoiceButton = styled.button`
  border: 2px solid var(--border);
  background: ${({ $active }) =>
    $active ? 'var(--background-tertiary)' : 'var(--background-secondary)'};
  color: var(--font-color-1);
  border-radius: 8px;
  padding: 0.5rem 0.9rem;
  cursor: pointer;
  font-weight: ${({ $active }) => ($active ? 700 : 500)};
`;

const ResultList = styled.ul`
  list-style: none;
  margin: 0.5rem 0 0;
  padding: 0;
  max-height: 16rem;
  overflow: auto;
  border: 1px solid var(--border);
  border-radius: 8px;
`;

const ResultButton = styled.button`
  width: 100%;
  text-align: left;
  border: 0;
  border-bottom: 1px solid var(--border);
  background: transparent;
  color: var(--font-color-1);
  padding: 0.55rem 0.75rem;
  cursor: pointer;

  &:hover {
    background: var(--background-tertiary);
  }
`;

const OrderedList = styled.ol`
  margin: 0.5rem 0 0;
  padding-left: 1.25rem;
`;

const OrderedRow = styled.li`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 0.4rem;
`;

const RowActions = styled.div`
  display: flex;
  gap: 0.35rem;
  flex-shrink: 0;
`;

const SmallButton = styled.button`
  border: 1px solid var(--border);
  background: var(--background-secondary);
  color: var(--font-color-1);
  border-radius: 6px;
  padding: 0.2rem 0.45rem;
  cursor: pointer;

  &:disabled {
    opacity: 0.4;
    cursor: default;
  }
`;

const ErrorText = styled.p`
  color: #b42318;
  margin: 0;
`;

function itemLabel(item, kind) {
  if (kind === 'directors') return item.name;
  const year = item.releaseDate ? ` (${String(item.releaseDate).slice(0, 4)})` : '';
  return `${item.title}${year}`;
}

async function readError(response) {
  try {
    const data = await response.json();
    if (typeof data?.error === 'string') return data.error;
  } catch {
    // Fall through to the status text.
  }
  return `Request failed (${response.status})`;
}

function ListForm({ listId = null }) {
  const navigate = useNavigate();
  const { isAdmin } = useAdmin();
  const { movies = [], directors = [], setLists, setPosts } = useOutletContext() || {};
  const isNew = listId == null;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [kind, setKind] = useState('movies');
  const [subjectDirectorId, setSubjectDirectorId] = useState('');
  const [selected, setSelected] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isNew) return undefined;

    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`/api/lists/${listId}`, {
          credentials: 'include',
        });
        if (!response.ok) {
          throw new Error(await readError(response));
        }
        const list = snakeToCamel(await response.json());
        if (cancelled) return;
        const items = Array.isArray(list.items) ? list.items : [];
        const nextKind =
          items.length > 0 && items[0].directorId != null && items[0].movieId == null
            ? 'directors'
            : 'movies';
        setTitle(list.title || '');
        setDescription(list.description || '');
        setKind(nextKind);
        setSubjectDirectorId(list.directorId ? String(list.directorId) : '');
        setSelected(
          items
            .map((item) => (nextKind === 'directors' ? item.director : item.movie))
            .filter(Boolean)
        );
      } catch (err) {
        if (!cancelled) setError(err.message || 'Could not load this list.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [isNew, listId]);

  const catalog = useMemo(
    () => (kind === 'directors' ? directors : movies) || [],
    [kind, directors, movies]
  );
  const selectedIds = useMemo(
    () => new Set(selected.map((item) => item.id)),
    [selected]
  );

  const matches = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return catalog
      .filter((item) => !selectedIds.has(item.id))
      .filter((item) => {
        if (!needle) return true;
        const label = kind === 'directors' ? item.name : item.title;
        return String(label || '')
          .toLowerCase()
          .includes(needle);
      })
      .slice(0, 12);
  }, [catalog, kind, query, selectedIds]);

  const changeKind = (nextKind) => {
    if (nextKind === kind) return;
    setKind(nextKind);
    setSelected([]);
    setQuery('');
    if (nextKind === 'directors') setSubjectDirectorId('');
  };

  const moveItem = (index, direction) => {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= selected.length) return;
    setSelected((current) => {
      const copy = [...current];
      const [moved] = copy.splice(index, 1);
      copy.splice(nextIndex, 0, moved);
      return copy;
    });
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError(null);

    const payload = camelToSnake({
      title,
      description,
      directorId:
        kind === 'movies' && subjectDirectorId ? Number(subjectDirectorId) : null,
      items:
        kind === 'directors'
          ? selected.map((item) => ({ directorId: item.id }))
          : selected.map((item) => ({ movieId: item.id })),
    });

    try {
      const response = await fetch(isNew ? '/api/lists' : `/api/lists/${listId}`, {
        method: isNew ? 'POST' : 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        throw new Error(await readError(response));
      }
      const saved = snakeToCamel(await response.json());
      const listPost = { ...saved, kind: 'list' };
      if (typeof setLists === 'function') {
        setLists((prev) => {
          const current = Array.isArray(prev) ? prev : [];
          const without = current.filter((list) => list.id !== saved.id);
          return [...without, saved];
        });
      }
      if (typeof setPosts === 'function') {
        setPosts((prev) => {
          const current = Array.isArray(prev) ? prev : [];
          const without = current.filter(
            (post) => !(post.kind === 'list' && post.id === saved.id)
          );
          const next = isNew ? [listPost, ...without] : [...without, listPost];
          return next.sort(
            (a, b) =>
              new Date(b.dateAdded || b.date_added || 0) -
              new Date(a.dateAdded || a.date_added || 0)
          );
        });
      }
      navigate(`/lists/${saved.id}/edit`);
    } catch (err) {
      setError(err.message || 'Could not save this list.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (isNew) return;
    const confirmed = window.confirm('Delete this list?');
    if (!confirmed) return;

    setSaving(true);
    setError(null);
    try {
      const response = await fetch(`/api/lists/${listId}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!response.ok) {
        throw new Error(await readError(response));
      }
      if (typeof setLists === 'function') {
        setLists((prev) =>
          Array.isArray(prev) ? prev.filter((list) => list.id !== listId) : prev
        );
      }
      if (typeof setPosts === 'function') {
        setPosts((prev) =>
          Array.isArray(prev)
            ? prev.filter((post) => !(post.kind === 'list' && post.id === listId))
            : prev
        );
      }
      navigate('/lists/new');
    } catch (err) {
      setError(err.message || 'Could not delete this list.');
      setSaving(false);
    }
  };

  if (!isAdmin) {
    return <p>Admin access is required to edit lists.</p>;
  }

  if (loading) {
    return <p>Loading list…</p>;
  }

  return (
    <StyledForm onSubmit={handleSave}>
      <h1>{isNew ? 'New list' : 'Edit list'}</h1>

      <div>
        <label htmlFor="list-title">Title</label>
        <input
          id="list-title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          required
        />
      </div>

      <div>
        <label htmlFor="list-description">Description</label>
        <textarea
          id="list-description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          rows={4}
          style={{ minHeight: '6rem' }}
        />
      </div>

      <div>
        <label>List contains</label>
        <ChoiceRow>
          <ChoiceButton
            type="button"
            $active={kind === 'movies'}
            onClick={() => changeKind('movies')}
          >
            Movies
          </ChoiceButton>
          <ChoiceButton
            type="button"
            $active={kind === 'directors'}
            onClick={() => changeKind('directors')}
          >
            Directors
          </ChoiceButton>
        </ChoiceRow>
      </div>

      {kind === 'movies' && (
        <div>
          <label htmlFor="list-director">Show on this director’s page</label>
          <select
            id="list-director"
            value={subjectDirectorId}
            onChange={(event) => setSubjectDirectorId(event.target.value)}
          >
            <option value="">None</option>
            {directors.map((director) => (
              <option key={director.id} value={director.id}>
                {director.name}
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label htmlFor="list-search">
          Add {kind === 'directors' ? 'directors' : 'movies'}
        </label>
        <input
          id="list-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={kind === 'directors' ? 'Search directors' : 'Search movies'}
        />
        <ResultList>
          {matches.map((item) => (
            <li key={item.id}>
              <ResultButton
                type="button"
                onClick={() => setSelected((current) => [...current, item])}
              >
                {itemLabel(item, kind)}
              </ResultButton>
            </li>
          ))}
          {matches.length === 0 && (
            <li>
              <ResultButton type="button" disabled>
                No matches
              </ResultButton>
            </li>
          )}
        </ResultList>
      </div>

      <div>
        <label>Order</label>
        {selected.length === 0 ? (
          <p>Nothing added yet.</p>
        ) : (
          <OrderedList>
            {selected.map((item, index) => (
              <OrderedRow key={item.id}>
                <span>{itemLabel(item, kind)}</span>
                <RowActions>
                  <SmallButton
                    type="button"
                    onClick={() => moveItem(index, -1)}
                    disabled={index === 0}
                  >
                    Up
                  </SmallButton>
                  <SmallButton
                    type="button"
                    onClick={() => moveItem(index, 1)}
                    disabled={index === selected.length - 1}
                  >
                    Down
                  </SmallButton>
                  <SmallButton
                    type="button"
                    onClick={() =>
                      setSelected((current) =>
                        current.filter((entry) => entry.id !== item.id)
                      )
                    }
                  >
                    Remove
                  </SmallButton>
                </RowActions>
              </OrderedRow>
            ))}
          </OrderedList>
        )}
      </div>

      {error && <ErrorText>{error}</ErrorText>}

      <ChoiceRow>
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving…' : 'Save list'}
        </Button>
        {!isNew && (
          <DeleteButton type="button" onClick={handleDelete} disabled={saving}>
            Delete list
          </DeleteButton>
        )}
      </ChoiceRow>
    </StyledForm>
  );
}

export default ListForm;
