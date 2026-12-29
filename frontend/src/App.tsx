import './App.css';
import { Routes, Route } from 'react-router-dom';
import Register from './pages/auth/register';
import Login from './pages/auth/login';
import Homepage from './pages/public/homepage';
import Navbar from './pages/public/navbaruser';
import ProtectedRoute from './pages/auth/protectedroute';
import AdminDashboard from './pages/admin/dashboard';
import Userpage from './pages/users/userpage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Homepage />} />
      <Route path="/auth/register" element={<Register />} />
      <Route path="/auth/login" element={<Login />} />
      <Route path="/public/navbaruser" element={<Navbar />} />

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
        path="/users/userpage"
        element={
          <ProtectedRoute allowedRoles={['user']}>
            <Navbar variant="user">
              <Userpage />
            </Navbar>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;
