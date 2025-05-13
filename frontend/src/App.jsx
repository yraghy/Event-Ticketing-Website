import "./App.css";
import Navbar from "./components/navbar.jsx";
import { Routes, Route } from "react-router-dom";
import HomePage from "./pages/HomePage.jsx";
function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<h1>About</h1>} />
        <Route path="/events" element={<h1>Events</h1>} />
        <Route path="/contact" element={<h1>Contact</h1>} />
      </Routes>
    </>
  );
}

export default App;
