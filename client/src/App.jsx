import { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import AdminRoute from "./components/admin/AdminRoute";
import AuthRoute from "./components/AuthRoute";

const Home = lazy(() => import("./pages/home/Home"));
const List = lazy(() => import("./pages/list/List"));
const Hotel = lazy(() => import("./pages/hotel/Hotel"));
const Login = lazy(() => import("./pages/login/Login"));
const Register = lazy(() => import("./pages/register/Register"));
const Bookings = lazy(() => import("./pages/bookings/Bookings"));
const Profile = lazy(() => import("./pages/profile/Profile"));
const NotFound = lazy(() => import("./pages/notFound/NotFound"));

const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminList = lazy(() => import("./pages/admin/AdminList"));
const AdminCreateUser = lazy(() => import("./pages/admin/AdminCreateUser"));
const AdminCreateHotel = lazy(() => import("./pages/admin/AdminCreateHotel"));
const AdminCreateRoom = lazy(() => import("./pages/admin/AdminCreateRoom"));
const AdminEditRecord = lazy(() => import("./pages/admin/AdminEditRecord"));

function PageFallback() {
  return (
    <div className="pageLoader">
      <div className="spinner" />
      <span>Loading page...</span>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/hotels" element={<List />} />
          <Route path="/hotels/:id" element={<Hotel />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/bookings" element={<AuthRoute><Bookings /></AuthRoute>} />
          <Route path="/profile" element={<AuthRoute><Profile /></AuthRoute>} />

          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <AdminRoute>
                <AdminList resource="users" />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/users/new"
            element={
              <AdminRoute>
                <AdminCreateUser />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/users/:id"
            element={
              <AdminRoute>
                <AdminEditRecord resource="users" />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/hotels"
            element={
              <AdminRoute>
                <AdminList resource="hotels" />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/hotels/new"
            element={
              <AdminRoute>
                <AdminCreateHotel />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/hotels/:id"
            element={
              <AdminRoute>
                <AdminEditRecord resource="hotels" />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/rooms"
            element={
              <AdminRoute>
                <AdminList resource="rooms" />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/rooms/new"
            element={
              <AdminRoute>
                <AdminCreateRoom />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/rooms/:id"
            element={
              <AdminRoute>
                <AdminEditRecord resource="rooms" />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/bookings"
            element={
              <AdminRoute>
                <AdminList resource="bookings" />
              </AdminRoute>
            }
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
