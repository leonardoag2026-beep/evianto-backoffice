import { Routes, Route } from 'react-router-dom';
import EventsManagerIndex from './subpages/index';
import EventCreate from './subpages/event-create';
import EventEdit from './subpages/event-edit';

const EventsManager = () => {
  return (
    <Routes>
      <Route index element={<EventsManagerIndex />} />
      <Route path="create" element={<EventCreate />} />
      <Route path="edit/:id" element={<EventEdit />} />
    </Routes>
  );
};

export default EventsManager;
