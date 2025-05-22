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
import Admin from "./pages/Admin/Admin.jsx";
import 'react-toastify/dist/ReactToastify.css';


function App() {
    return (
        <>
            <Navbar />
            <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/register" element={<Register />} />
                <Route path="/login" element={<Login />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/AdminPage" element={<Admin />} />
                <Route path="/createEvent" element={<CreateEvent />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/profile/edit" element={<UpdateProfileForm />} />
                <Route path="/your-bookings" element={<UserBooking />} />
                <Route path="/bookings" element={<UserBookingsPage />} />
                <Route path="/Events" element={<EventList />} />
                <Route path="/admin/users" element={<AdminUsersPage />} />
                <Route path="/admin/users/edit/:userId" element={<UserRoleUpdate />} />
                <Route
                    path="/admin/users/delete/:userId"
                    element={<ConfirmationDialog />}
                />
                <Route path="/unauthorized" element={<UnauthorizedPage />} />
                <Route path="/admin/events" element={<AdminEventsPage />} />
                <Route path="/admin/events/edit/:eventId" element={<EditEvent />} />
                <Route path="/events/:id" element={<EventDetails />} />
                <Route path="/events/edit/:id" element={<EditEvent />} />
            </Routes>
            <ToastContainer position="top-right" autoClose={3000} />
        </>
    );
}

export default App;