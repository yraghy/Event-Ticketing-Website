import "./App.css";
import Navbar from "./components/navbar.jsx";
import { Routes, Route } from "react-router-dom";
import HomePage from "./pages/HomePage.jsx";
import Register from "./pages/Auth/register.jsx";
import Login from "./pages/Auth/login.jsx";
import Contact from "./components/Contact.jsx";
import AdminEventsPage from "./pages/Admin/AdminEventsPage.jsx";
import CreateEvent from "./pages/Event/CreateEvent.jsx";
import EventList from "./pages/Event/EventList.jsx";
import UserBookingsPage from "./pages/Booking/UserBookingsPage.jsx";
import { ToastContainer } from 'react-toastify';
import Profile from "./pages/User/ProfilePage.jsx";
import UpdateProfileForm from "./pages/User/UpdateProfileForm";
import UserBooking from "./pages/User/UserBooking.jsx";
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
                <Route path="/admin/events" element={<AdminEventsPage />} />
                <Route path="/createEvent" element={<CreateEvent />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/profile/edit" element={<UpdateProfileForm />} />
                <Route path="/your-bookings" element={<UserBooking />} />
                <Route path="/bookings" element={<UserBookingsPage />} />
                <Route path="/Events" element={<EventList />} />
            </Routes>
            <ToastContainer position="top-right" autoClose={3000} />
        </>
    );
}

export default App;