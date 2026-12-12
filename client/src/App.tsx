
import { Routes, Route } from "react-router";

import Home from "./pages/Home";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import RoutePlaceholder from "./pages/RoutePlaceholder";
import CustomerDashboard from "./pages/customer/CustomerDashboard";
import BookingPage from "./pages/customer/BookingPage";
import CustomerProfile from "./pages/customer/CustomerProfile";
import StaffDashboard from "./pages/staff/StaffDashboard";
import StaffProfile from "./pages/staff/StaffProfile";

import {
  GuestRoute,
  ProtectedRoute,
} from "./routes/ProtectedRoute";

import RoleRedirect from "./routes/RoleRedirect";

function App() {
  return (
    <Routes>

      {/* Public Homepage */}
      <Route path="/" element={<Home />} />

      {/* Guest Only Pages */}
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      {/* Redirect According to User Role */}
      <Route path="/dashboard" element={<RoleRedirect />} />

      {/* Customer Routes */}
      <Route element={<ProtectedRoute allowedRoles={["CUSTOMER"]} />}>
        <Route
          path="/customer/dashboard"
          element={<CustomerDashboard />}
        />

        <Route
          path="/customer/profile"
          element={<CustomerProfile />}
        />

        <Route
          path="/book-appointment"
          element={<BookingPage />}
        />
      </Route>


      {/* Staff Routes */}
      <Route element={<ProtectedRoute allowedRoles={["STAFF"]} />}>
        <Route
          path="/staff/dashboard"
          element={<StaffDashboard />}
        />

        <Route
          path="/staff/profile"
          element={<StaffProfile />}
        />
      </Route>

      {/* Admin Routes */}
      <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
        <Route
          path="/admin/dashboard"
          element={
            <RoutePlaceholder
              title="Admin Dashboard"
              description="Manage your Elegance Hair Studio."
            />
          }
        />
      </Route>

      {/* Unauthorized */}
      <Route
        path="/unauthorized"
        element={
          <RoutePlaceholder
            title="Access Denied"
            description="You do not have permission to access this page."
          />
        }
      />

      {/* 404 */}
      <Route
        path="*"
        element={
          <RoutePlaceholder
            title="Page Not Found"
            description="The page you are looking for does not exist."
          />
        }
      />

    </Routes>
  );
}

export default App;
