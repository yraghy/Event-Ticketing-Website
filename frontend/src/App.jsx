import "./App.css";
import Navbar from "./components/navbar.jsx";
import { Routes, Route } from "react-router-dom";
import HomePage from "./pages/HomePage.jsx";
import Register from "./pages/Auth/Register.jsx";
import Login from "./pages/Auth/login.jsx";
import Contact from "./components/Contact.jsx";
function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/contact" element={<h1>Contact</h1>} />
      </Routes>
    </>
  );
}

export default App;
