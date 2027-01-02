import { useLayoutEffect, useRef, useState } from 'react';
import { Button } from '@styles';
import styled from 'styled-components';

const BIO_CLAMP_LINES = 6;
const PORTRAIT_FALLBACK = 'https://placehold.co/500x750?text=No+Photo';

const Banner = styled.img`
  width: 100%;
  max-height: 500px;
  object-fit: cover;
  filter: grayscale(60%);
  border-radius: 8px 8px 0 0;
`;

const InfoShell = styled.div`
  width: 100%;
  padding: 16px 20px 12px;
  border-bottom: 1px solid var(--border);
`;

const Info = styled.div`
  display: grid;
  grid-template-columns: ${({ $hasPortrait }) =>
    $hasPortrait ? '180px minmax(0, 1fr)' : 'minmax(0, 1fr)'};
  column-gap: 24px;
  align-items: start;

  @media (max-width: 768px) {
    grid-template-columns: ${({ $hasPortrait }) =>
      $hasPortrait ? '120px minmax(0, 1fr)' : '1fr'};
    grid-template-areas: ${({ $hasPortrait }) =>
      $hasPortrait
        ? `'portrait name'
           'bio bio'`
        : `'name'
           'bio'`};
    column-gap: 12px;
    row-gap: 12px;
  }
`;

const TextStack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;

  @media (max-width: 768px) {
    display: contents;
  }
`;

const Portrait = styled.img`
  width: 100%;
  aspect-ratio: 2 / 3;
  object-fit: cover;
  object-position: center top;
  border-radius: 8px;
  filter: grayscale(60%);
  background: var(--background);

  @media (max-width: 768px) {
    grid-area: portrait;
    align-self: center;
  }
`;

const NameBlock = styled.div`
  text-align: left;

  h1 {
    margin: 0;
    font-size: clamp(1.6rem, 3vw, 2rem);
    text-align: left;
  }

  @media (max-width: 768px) {
    grid-area: name;
    align-self: center;
  }
`;

const BioColumn = styled.div`
  min-width: 0;

  @media (max-width: 768px) {
    grid-area: bio;
  }
`;

const BioText = styled.p`
  margin: 0;
  max-width: 800px;
  text-align: justify;
  line-height: 1.5;

  ${({ $clamped }) =>
    $clamped
      ? `
    display: -webkit-box;
    -webkit-line-clamp: ${BIO_CLAMP_LINES};
    -webkit-box-orient: vertical;
    overflow: hidden;
  `
      : ''}
`;

const BioToggle = styled.button`
  appearance: none;
  background: none;
  border: none;
  padding: 0;
  margin-top: 0.5rem;
  color: var(--font-color-1);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  text-decoration: underline;
  text-underline-offset: 2px;

  &:focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: 2px;
  }
`;

const ActionsRow = styled.div`
  margin-top: 0.75rem;
  width: 100%;
  display: flex;
  justify-content: flex-end;
`;

const BioContainer = styled.div`
  width: 100%;
`;

function DirectorBio({ director, isAdmin = false, onEdit = () => {} }) {
  const { id, name, backdrop, biography, coverPhoto } = director;
  const bioRef = useRef(null);
  const [expanded, setExpanded] = useState(false);
  const [canExpand, setCanExpand] = useState(false);
  const bannerSrc = backdrop
    ? `/api/directors/${id}/backdrop/view?v=${encodeURIComponent(backdrop)}`
    : null;
  const portraitSrc = coverPhoto || PORTRAIT_FALLBACK;

  useLayoutEffect(() => {
    setExpanded(false);
  }, [id]);

  useLayoutEffect(() => {
    const el = bioRef.current;
    if (!el || !biography) {
      setCanExpand(false);
      return undefined;
    }

    const measure = () => {
      if (expanded) {
        setCanExpand(true);
        return;
      }
      setCanExpand(el.scrollHeight > el.clientHeight + 1);
    };

    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(el);
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [biography, expanded, id]);

  return (
    <BioContainer>
      {bannerSrc ? <Banner src={bannerSrc} alt={`Backdrop for ${name}`} /> : null}
      <InfoShell>
        <Info $hasPortrait={Boolean(portraitSrc)}>
          <Portrait src={portraitSrc} alt={`Photo of ${name}`} />
          <TextStack>
            <NameBlock>
              <h1>{name}</h1>
            </NameBlock>
            <BioColumn>
              {biography && (
                <>
                  <BioText ref={bioRef} $clamped={!expanded}>
                    {biography}
                  </BioText>
                  {canExpand ? (
                    <BioToggle
                      type="button"
                      aria-expanded={expanded}
                      onClick={() => setExpanded((open) => !open)}
                    >
                      {expanded ? 'Show less' : 'Read more'}
                    </BioToggle>
                  ) : null}
                </>
              )}
            </BioColumn>
          </TextStack>
        </Info>
        {isAdmin && (
          <ActionsRow>
            <Button onClick={onEdit}>Edit Director</Button>
          </ActionsRow>
        )}
      </InfoShell>
    </BioContainer>
  );
}

export default DirectorBio;
