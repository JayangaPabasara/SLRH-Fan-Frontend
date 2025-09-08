import React, { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { toast } from "react-toastify";

const ProtectedRoute = ({ children }) => {
  const { user } = useContext(AuthContext);

  if (!user) {
    toast.info("You must login to the system to access this service", {
      toastId: "login-required",
    });
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;
