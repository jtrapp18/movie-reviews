import styled from 'styled-components';
import { StaticPageShell } from '@styles';
import {
  StaticPageHeader,
  StaticPageSubtitle,
} from '@components/layout/staticPageStyles';
import GradingContent from '@components/about/GradingContent';
import { getGradingContent } from '@components/about/gradingContentData';

const GradingBody = styled.div`
  width: 100%;
  text-align: left;
`;

const PlaceholderNote = styled.p`
  margin-top: 1.5rem;
  padding: 1rem 1.1rem;
  border-left: 4px solid var(--border);
  background: var(--background-secondary);
  color: var(--font-color-2);
`;

function Grading() {
  const content = getGradingContent();

  return (
    <StaticPageShell>
      <StaticPageHeader>
        <h1>{content.title}</h1>
        <StaticPageSubtitle>{content.systemTitle}</StaticPageSubtitle>
      </StaticPageHeader>

      <GradingBody>
        <GradingContent />

        <PlaceholderNote>
          A more detailed write-up of this grading system is coming soon.
        </PlaceholderNote>
      </GradingBody>
    </StaticPageShell>
  );
}

export default Grading;
