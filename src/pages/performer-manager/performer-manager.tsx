import { Routes, Route } from 'react-router-dom';
import PerformerManagerIndex from './subpages/index';
import PerformerCreate from './subpages/performer-create';
import PerformerEdit from './subpages/performer-edit';

const PerformerManager = () => {
  return (
    <Routes>
      <Route index element={<PerformerManagerIndex />} />
      <Route path="create" element={<PerformerCreate />} />
      <Route path="edit/:id" element={<PerformerEdit />} />
    </Routes>
  );
};

export default PerformerManager;