import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import AdminLayout from './components/admin/AdminLayout';
import Home from './pages/Home';
import About from './pages/About';
import Rooms from './pages/Rooms';
import Facilities from './pages/Facilities';
import Gallery from './pages/Gallery';
import Location from './pages/Location';
import Contact from './pages/Contact';
import Login from './pages/Login';
import NotFound from './pages/NotFound';
import Dashboard from './pages/admin/Dashboard';
import RoomsAdmin from './pages/admin/RoomsAdmin';
import GalleryAdmin from './pages/admin/GalleryAdmin';
import MessagesAdmin from './pages/admin/MessagesAdmin';
import ReservationsAdmin from './pages/admin/ReservationsAdmin';
import SettingsAdmin from './pages/admin/SettingsAdmin';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="a-propos" element={<About />} />
        <Route path="chambres" element={<Rooms />} />
        <Route path="equipements" element={<Facilities />} />
        <Route path="galerie" element={<Gallery />} />
        <Route path="emplacement" element={<Location />} />
        <Route path="contact" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route path="connexion" element={<Login />} />

      <Route
        path="admin"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="chambres" element={<RoomsAdmin />} />
        <Route path="galerie" element={<GalleryAdmin />} />
        <Route path="messages" element={<MessagesAdmin />} />
        <Route path="reservations" element={<ReservationsAdmin />} />
        <Route path="parametres" element={<SettingsAdmin />} />
      </Route>
    </Routes>
  );
}
