import { Link } from 'react-router-dom';
import styled from 'styled-components';

const Nav = styled.nav`
  width: 100%;
  box-sizing: border-box;
  margin: 0 0 0.5rem;

  @media (max-width: 768px) {
    padding: 1rem 1rem 0;
  }
`;

const List = styled.ol`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem 0.45rem;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 0.75rem;
  line-height: 1.35;
  color: var(--font-color-2);

  /* Global li/a/span rules set --default-font-size, which grows on large screens. */
  li,
  a,
  span {
    font-size: inherit;
  }
`;

const Item = styled.li`
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  min-width: 0;
`;

const CrumbLink = styled(Link)`
  color: var(--font-color-2);
  opacity: 0.62;
  text-decoration: none;

  &:hover {
    opacity: 1;
    color: var(--font-color-1);
    text-decoration: underline;
    text-underline-offset: 0.18em;
  }
`;

const Current = styled.span`
  color: var(--font-color-2);
  opacity: 0.55;
  overflow-wrap: anywhere;
`;

const Separator = styled.span`
  color: var(--font-color-2);
  opacity: 0.45;
`;

function Breadcrumbs({ items = [] }) {
  const crumbs = items.filter((item) => item?.label);

  if (!crumbs.length) return null;

  return (
    <Nav aria-label="Breadcrumb">
      <List>
        {crumbs.map((item, index) => {
          const isLast = index === crumbs.length - 1;
          const key = `${item.to || 'current'}-${item.label}-${index}`;

          return (
            <Item key={key}>
              {index > 0 ? <Separator aria-hidden="true">/</Separator> : null}
              {item.to && !isLast ? (
                <CrumbLink to={item.to}>{item.label}</CrumbLink>
              ) : (
                <Current aria-current={isLast ? 'page' : undefined}>
                  {item.label}
                </Current>
              )}
            </Item>
          );
        })}
      </List>
    </Nav>
  );
}

export default Breadcrumbs;
