import { createPortal } from 'react-dom';
import { Button, CancelButton } from '@styles';
import styled from 'styled-components';

const ModalOverlay = styled.div`
  position: fixed;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 10050;
  padding: 1rem;
`;

const ModalContent = styled.div`
  background: white;
  padding: 30px;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  max-width: 400px;
  width: 100%;
  text-align: center;
`;

const ModalTitle = styled.h2`
  color: #222;
  margin: 0 0 15px;
  font-size: 1.5rem;
`;

const ModalMessage = styled.p`
  color: #666;
  margin: 0 0 25px;
  line-height: 1.5;
`;

const ButtonContainer = styled.div`
  display: flex;
  gap: 15px;
  justify-content: center;
  flex-wrap: wrap;
`;

function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm',
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  confirming = false,
}) {
  if (!isOpen) return null;

  return createPortal(
    <ModalOverlay
      role="presentation"
      onClick={() => {
        if (!confirming) onClose();
      }}
    >
      <ModalContent
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <ModalTitle id="confirm-modal-title">{title}</ModalTitle>
        {message ? <ModalMessage>{message}</ModalMessage> : null}
        <ButtonContainer>
          <CancelButton type="button" onClick={onClose} disabled={confirming}>
            {cancelLabel}
          </CancelButton>
          <Button type="button" onClick={onConfirm} disabled={confirming}>
            {confirming ? 'Adding...' : confirmLabel}
          </Button>
        </ButtonContainer>
      </ModalContent>
    </ModalOverlay>,
    document.body
  );
}

export default ConfirmModal;
