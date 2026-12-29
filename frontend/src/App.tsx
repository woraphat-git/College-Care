import './App.css';
import { Routes, Route } from 'react-router-dom';
import Register from './pages/auth/register';
import Login from './pages/auth/login';
import Homepage from './pages/public/homepage';
import Navbar from './pages/public/navbaruser';
import ProtectedRoute from './pages/auth/protectedroute';
import AdminDashboard from './pages/admin/dashboard';
import AdminCategories from './pages/admin/categories';
import AdminLocations from './pages/admin/locations';
import TechnicianWorkDetailPage from './pages/technician/workdetail';
import NotificationsPage from './pages/shared/notifications';
import RatingPage from './pages/users/rating';
import Userpage from './pages/users/userpage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Homepage />} />
      <Route path="/auth/register" element={<Register />} />
      <Route path="/auth/login" element={<Login />} />
      <Route path="/public/navbaruser" element={<Navbar />} />

      {/* Admin routes */}
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <Navbar variant="admin">
              <AdminDashboard />
            </Navbar>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/categories"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <Navbar variant="admin">
              <AdminCategories />
            </Navbar>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/locations"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <Navbar variant="admin">
              <AdminLocations />
            </Navbar>
          </ProtectedRoute>
        }
      />

      {/* Technician routes */}
      <Route
        path="/technician/work/:id"
        element={
          <ProtectedRoute allowedRoles={['tech', 'admin']}>
            <Navbar variant="technician">
              <TechnicianWorkDetailPage />
            </Navbar>
          </ProtectedRoute>
        }
      />
      <Route
        path="/technician/work"
        element={
          <ProtectedRoute allowedRoles={['tech', 'admin']}>
            <Navbar variant="technician">
              <TechnicianWorkDetailPage />
            </Navbar>
          </ProtectedRoute>
        }
      />

      {/* User routes */}
      <Route
        path="/users/userpage"
        element={
          <ProtectedRoute allowedRoles={['user']}>
            <Navbar variant="user">
              <Userpage />
            </Navbar>
          </ProtectedRoute>
        }
      />
      <Route
        path="/users/rating"
        element={
          <ProtectedRoute allowedRoles={['user']}>
            <Navbar variant="user">
              <RatingPage />
            </Navbar>
          </ProtectedRoute>
        }
      />

      {/* Shared routes */}
      <Route
        path="/notifications"
        element={
          <ProtectedRoute allowedRoles={['user', 'tech', 'admin']}>
            <Navbar variant="user">
              <NotificationsPage />
            </Navbar>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;
