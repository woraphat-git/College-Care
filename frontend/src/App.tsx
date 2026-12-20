
import './App.css'
import { Routes , Route  } from 'react-router-dom'
import Register from './pages/auth/register'
import Login from './pages/auth/login'
import Homepage from './pages/public/homepage'
import Navbar from './pages/public/navbaruser'

import ProtectedRoute from './pages/auth/protectedroute'
import AdminDashboard from './pages/admin/dashboard'


function App() {

  return (
    <>
    
      <Routes>
        <Route path='/' element={<Homepage/>}></Route>
        <Route path='/auth/register' element={<Register/>}></Route>
        <Route path='/auth/login' element={<Login/>}></Route>
        <Route path='/public/navbaruser' element={<Navbar/>}></Route>


        <Route path='/admin/dashboard'
        element={
            <ProtectedRoute allowedRoles={["admin"]}>
            <AdminDashboard/>
            </ProtectedRoute>
        }/>
      </Routes>

    </>
  )
}

export default App
