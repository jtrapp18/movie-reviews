import { StyledTable } from '@styles';
import {
  getGradingContent,
  getGradingTiers,
} from '@components/about/gradingContentData';

function GradingParagraphs({ text }) {
  if (!text) return null;

  const paragraphs = text
    .split(/\n\s*\n/)
    .map((s) => s.trim().replace(/\n/g, ' '))
    .filter(Boolean);

  return (
    <>
      {paragraphs.map((para, index) => (
        <p key={index}>{para}</p>
      ))}
    </>
  );
}

function GradingContent() {
  const content = getGradingContent();
  const gradingTiers = getGradingTiers();

  return (
    <>
      <GradingParagraphs text={content.intro} />

      <StyledTable>
        <thead>
          <tr>
            {content.table.headers.map((header, index) => (
              <th key={index}>{header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {gradingTiers.map((row, index) => (
            <tr key={index}>
              <td>{row.grade}</td>
              <td>{row.tier}</td>
              <td>{row.definition}</td>
            </tr>
          ))}
        </tbody>
      </StyledTable>

      <GradingParagraphs text={content.notes} />

      {(content.sections || []).map((section, index) => (
        <div key={index}>
          <h3>{section.title}</h3>
          <GradingParagraphs text={section.body} />
        </div>
      ))}
    </>
  );
}

export default GradingContent;
