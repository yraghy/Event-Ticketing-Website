import "./App.css";
import Navbar from "./components/navbar.jsx";
import { Routes, Route } from "react-router-dom";
import HomePage from "./pages/HomePage.jsx";
import Register from "./pages/Auth/register.jsx";
import Login from "./pages/Auth/login.jsx";
import Contact from "./components/Contact.jsx";
import Admin from "./pages/Admin/Admin.jsx";
import CreateEvent from "./pages/Event/CreateEvent.jsx";
import EventList from "./pages/Event/EventList.jsx";
import UserBookingsPage from "./pages/Booking/UserBookingsPage.jsx";
import { ToastContainer } from 'react-toastify';
import Profile from "./pages/User/ProfilePage.jsx";
import UpdateProfileForm from "./pages/User/UpdateProfileForm";
import UserBooking from "./pages/User/UserBooking.jsx";
import AdminUsersPage from "./pages/Admin/AdminUsersPage.jsx";
import UserRoleUpdate from "./pages/Admin/UpdateUserRoleModal.jsx";
import ConfirmationDialog from "./pages/Admin/ConfirmationDialog.jsx";
import UnauthorizedPage from "./pages/Auth/UnauthorizedPage.jsx";
import AdminEventsPage from "./pages/Admin/AdminEventsPage.jsx";
import EventDetails from "./pages/Event/EventDetails.jsx";
import EditEvent from "./pages/Event/EditEvent.jsx";
import BookingDetails from "./pages/Booking/BookingDetails.jsx";
import MyEvents from "./pages/Event/MyEvents.jsx";
import { AuthProvider } from './context/AuthContext';
import 'react-toastify/dist/ReactToastify.css';
import EventAnalytics from "./pages/Event/EventAnalytics.jsx";

function App() {
    return (
        <AuthProvider>
            <Navbar />
            <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/events" element={<EventList />} />
                <Route path="/events/:id" element={<EventDetails />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/profile/edit" element={<UpdateProfileForm />} />
                <Route path="/bookings" element={<UserBookingsPage />} />
                <Route path="/bookings/:id" element={<BookingDetails />} />

                <Route path="/AdminPage" element={<Admin />} />
                <Route path="/my-events" element={<MyEvents />} />
                <Route path="/my-events/new" element={<CreateEvent />} />
                <Route path="/my-events/analytics" element={<EventAnalytics />} />
                <Route path="/your-bookings" element={<UserBooking />} />
                <Route path="/admin/users/edit/:userId" element={<UserRoleUpdate />} />
                <Route
                    path="/admin/users/delete/:userId"
                    element={<ConfirmationDialog />}
                />
                <Route path="/admin/events" element={<AdminEventsPage />} />
                <Route path="/admin/users" element={<AdminUsersPage />} />
                <Route path="/admin/events/edit/:eventId" element={<EditEvent />} />

                <Route path="/events/edit/:id" element={<EditEvent />} />
                <Route path="/unauthorized" element={<UnauthorizedPage />} />
            </Routes>
            <ToastContainer
                position="top-right"
                autoClose={3000}
                style={{ marginTop: '4rem' }}
            />
        </AuthProvider>
    );
}

export default App;