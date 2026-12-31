import { useParams } from 'react-router-dom';
import { StyledContainer } from '@styles';
import ListForm from '@features/lists/components/ListForm';

function ListEditor() {
  const { id } = useParams();

  return (
    <StyledContainer>
      <ListForm listId={id ? Number(id) : null} />
    </StyledContainer>
  );
}

export default ListEditor;
