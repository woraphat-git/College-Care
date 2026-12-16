import React from "react";
import { Navigate } from "react-router-dom";

interface protectedRouteProps {
    children: React.ReactNode;
    allowedRoles: string[];
}

const ProtectedRoute = ({ children, allowedRoles}: protectedRouteProps) => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");


    if (!token) {
        return <Navigate to="/auth/login" replace/>
    }

    if (!role || !allowedRoles.includes(role)) {
        return <Navigate to="/"replace />
    }
    return <>{children}</>

}

export default ProtectedRoute