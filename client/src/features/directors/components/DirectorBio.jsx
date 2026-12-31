import { useLayoutEffect, useRef, useState } from 'react';
import { Button } from '@styles';
import styled from 'styled-components';

const BIO_CLAMP_LINES = 6;

const Image = styled.img`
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
  grid-template-columns: minmax(160px, 220px) minmax(0, 1fr);
  gap: 24px;
  align-items: start;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 12px;
  }
`;

const NameBlock = styled.div`
  text-align: left;

  h1 {
    margin: 0;
    font-size: clamp(1.6rem, 3vw, 2rem);
    text-align: left;
  }
`;

const BioColumn = styled.div`
  border-left: 1px solid var(--border);
  padding-left: 20px;

  @media (max-width: 768px) {
    border-left: none;
    padding-left: 0;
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

const DIRECTOR_CREW_FALLBACK = "/images/crew.jpeg";

function DirectorBio({ director, isAdmin = false, onEdit = () => {} }) {
  const { id, name, backdrop, biography } = director;
  const bioRef = useRef(null);
  const [expanded, setExpanded] = useState(false);
  const [canExpand, setCanExpand] = useState(false);
  const imageSrc = backdrop
    ? `/api/directors/${id}/backdrop/view?v=${encodeURIComponent(backdrop)}`
    : DIRECTOR_CREW_FALLBACK;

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
      {imageSrc === DIRECTOR_CREW_FALLBACK ? (
        <picture>
          <source srcSet="/images/crew.webp" type="image/webp" />
          <Image src={DIRECTOR_CREW_FALLBACK} alt={`Backdrop for ${name}`} />
        </picture>
      ) : (
        <Image src={imageSrc} alt={`Backdrop for ${name}`} />
      )}
      <InfoShell>
        <Info>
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
