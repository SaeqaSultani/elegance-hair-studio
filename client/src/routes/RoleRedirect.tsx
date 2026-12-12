import { Navigate } from "react-router";
import { useAuth } from "../context/AuthContext";

const rolePaths = {
  CUSTOMER: "/customer/dashboard",
  STAFF: "/staff/dashboard",
  ADMIN: "/admin/dashboard",
} as const;

export default function RoleRedirect() {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <Navigate
      to={rolePaths[user.role]}
      replace
    />
  );
}