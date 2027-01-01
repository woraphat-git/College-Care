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
import TechnicianHomePage from './pages/technician/home';
import TechnicianWorkDetailPage from './pages/technician/workdetail';
import TechnicianCalendarPage from './pages/technician/calendar';
import NotificationsPage from './pages/shared/notifications';
import RatingPage from './pages/users/rating';
import Userpage from './pages/users/userpage';
import Profileuserpage from './pages/users/profile';
import ReportIssuePage from './pages/users/reportissue';
import MyTicketsPage from './pages/users/mytickets';

function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<Homepage />} />
      <Route path="/auth/register" element={<Register />} />
      <Route path="/auth/login" element={<Login />} />
      <Route path="/public/navbaruser" element={<Navbar />} />

      {/* Admin-only routes */}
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

      {/* Technician-only routes */}
      <Route
        path="/technician/home"
        element={
          <ProtectedRoute allowedRoles={['tech']}>
            <Navbar variant="technician">
              <TechnicianHomePage />
            </Navbar>
          </ProtectedRoute>
        }
      />
      <Route
        path="/technician/work/:id"
        element={
          <ProtectedRoute allowedRoles={['tech']}>
            <Navbar variant="technician">
              <TechnicianWorkDetailPage />
            </Navbar>
          </ProtectedRoute>
        }
      />

      

      <Route
        path="/technician/work"
        element={
          <ProtectedRoute allowedRoles={['tech']}>
            <Navbar variant="technician">
              <TechnicianWorkDetailPage />
            </Navbar>
          </ProtectedRoute>
        }
      />

      <Route
        path="/technician/calendar"
        element={
          <ProtectedRoute allowedRoles={['tech']}>
            <Navbar variant="technician">
              <TechnicianCalendarPage />
            </Navbar>
          </ProtectedRoute>
        }
      />

      

      

      {/* User-only routes */}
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

      <Route
        path="/users/profile"
        element={
          <ProtectedRoute allowedRoles={['user', 'admin','tech']}>
            <Navbar>
              <Profileuserpage />
            </Navbar>
          </ProtectedRoute>
        }
      />

      <Route
        path="/users/report"
        element={
          <ProtectedRoute allowedRoles={['user']}>
            <Navbar variant="user">
              <ReportIssuePage />
            </Navbar>
          </ProtectedRoute>
        }
      />

      <Route
        path="/users/tickets"
        element={
          <ProtectedRoute allowedRoles={['user']}>
            <Navbar variant="user">
              <MyTicketsPage />
            </Navbar>
          </ProtectedRoute>
        }
      />

      {/* Shared authenticated route (Navbar auto-matches user's role) */}
      <Route
        path="/notifications"
        element={
          <ProtectedRoute allowedRoles={['user', 'tech', 'admin']}>
            <Navbar>
              <NotificationsPage />
            </Navbar>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;
