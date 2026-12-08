import { Routes, Route } from 'react-router-dom';
import LocationManagerIndex from './subpages/index.tsx';
import LocationCreate from './subpages/location-create.tsx';
import LocationEdit from './subpages/location-edit.tsx';

const LocationManager = () => {
  return (
    <Routes>
      <Route index element={<LocationManagerIndex />} />
      <Route path="create" element={<LocationCreate />} />
      <Route path="edit/:id" element={<LocationEdit />} />
    </Routes>
  );
};

export default LocationManager;
