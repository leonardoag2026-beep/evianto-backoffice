/* Components */
import { UserOverview } from '../../../modules/user-manager/components/user-overview';

export default function UserManagerIndex() {
  const handleDelete = async (userId: string) => {
    if (window.confirm('Tem certeza que deseja excluir este usuário?')) {
      console.log('Delete user:', userId);
    }
  };

  return <UserOverview onDelete={handleDelete} />;
}
