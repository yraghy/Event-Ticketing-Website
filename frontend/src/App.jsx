import "./App.css";
import Navbar from "./components/navbar.jsx";
import { Routes, Route } from "react-router-dom";
import HomePage from "./pages/HomePage.jsx";
import Register from "./pages/Auth/register.jsx";
import Login from "./pages/Auth/login.jsx";
import Contact from "./components/Contact.jsx";
import Admin from "./pages/Admin/Admin.jsx";
import CreateEvent from "./pages/Event/CreateEvent.jsx";
import Profile from "./pages/User/UserProfile.jsx"; // Import the Profile page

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
                <Route path="/profile" element={<Profile />} /> {/* Add the Profile route */}
            </Routes>
        </>
    );
}

export default App;