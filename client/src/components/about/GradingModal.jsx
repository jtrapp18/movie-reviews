import { Link } from 'react-router-dom';
import styled from 'styled-components';
import Modal from '@components/ui/Modal';
import GradingContent from '@components/about/GradingContent';
import { getGradingContent } from '@components/about/gradingContentData';

const FullPageLink = styled(Link)`
  display: inline-block;
  margin-top: 1.25rem;
  color: var(--font-color-1);
  text-decoration: underline;

  &:hover {
    color: var(--cinema-gold-dark);
  }
`;

const GradingModal = ({ isOpen, onClose }) => {
  const content = getGradingContent();

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={content.title}
      subtitle={content.systemTitle}
    >
      <GradingContent />

      <FullPageLink to="/grading" onClick={onClose}>
        Read the full grading system
      </FullPageLink>
    </Modal>
  );
};

export default GradingModal;
