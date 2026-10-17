import React, { useState, useRef, useEffect } from "react";
import { useNavigate, Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-toastify";
import { useTheme } from "../context/ThemeContext.jsx";

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Light mode" : "Dark mode"}
      className="flex items-center justify-center h-11 w-11 rounded-full border border-line-strong bg-transparent text-fg hover:border-fg"
    >
      <svg
        aria-hidden="true"
        className="h-5 w-5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {isDark ? (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
          </>
        ) : (
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
        )}
      </svg>
    </button>
  );
}

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const profileDropdownRef = useRef(null);
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const toggleProfileDropdown = () => {
    setIsProfileDropdownOpen(!isProfileDropdownOpen);
  };

  const closeMenus = () => {
    setIsMenuOpen(false);
    setIsProfileDropdownOpen(false);
  };

  const handleLogout = async () => {
    try {
      await logout();
      closeMenus();
      toast.success("Logged out successfully");
      navigate("/");
    } catch (error) {
      toast.error("Failed to logout");
      console.error("Logout error:", error);
    }
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (
        profileDropdownRef.current &&
        !profileDropdownRef.current.contains(event.target)
      ) {
        setIsProfileDropdownOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const getNavLinks = () => {
    const commonLinks = [
      { to: "/", text: "Home" },
      { to: "/events", text: "Events" },
    ];

    if (!user) return commonLinks;

    switch (user.role) {
      case "System Admin":
        return [
          ...commonLinks,
          { to: "/admin/events", text: "Manage Events" },
          { to: "/admin/users", text: "Manage Users" },
        ];
      case "Organizer":
        return [
          ...commonLinks,
          { to: "/my-events", text: "My Events" },
          { to: "/my-events/new", text: "Create Event" },
        ];
      case "Standard User":
        return [...commonLinks, { to: "/bookings", text: "My Bookings" }];
      default:
        return commonLinks;
    }
  };

  const linkClass = ({ isActive }) =>
    `transition-colors hover:text-accent-text ${isActive ? "text-accent-text" : "text-fg"}`;

  const menuItemClass =
    "block w-full px-4 py-3 text-left text-sm text-fg bg-transparent hover:bg-line hover:text-accent-text";

  return (
    <header className="w-full bg-bg border-b border-line font-body">
      <div className="container mx-auto px-6">
        <nav
          aria-label="Main"
          className="flex items-center justify-between gap-4 min-h-18 py-3"
        >
          {/* Logo */}
          <Link
            to="/"
            className="font-display text-[28px] leading-none tracking-wide text-fg"
          >
            EVENT<span className="text-accent-text">TIX</span>
          </Link>

          {/* Desktop Navigation Links */}
          <ul className="hidden md:flex gap-7 text-[15px] font-medium">
            {getNavLinks().map((link) => (
              <li key={link.to}>
                <NavLink to={link.to} end={link.to === "/"} className={linkClass}>
                  {link.text}
                </NavLink>
              </li>
            ))}
          </ul>

          {/* Account (desktop) */}
          <div className="hidden md:flex items-center gap-3">
            <ThemeToggle />
            {user ? (
              <div className="relative" ref={profileDropdownRef}>
                <button
                  onClick={toggleProfileDropdown}
                  className="flex items-center gap-2 min-h-11 px-4 rounded-full border border-line-strong bg-transparent text-fg text-[15px] hover:border-fg"
                  aria-label="Account options"
                  aria-expanded={isProfileDropdownOpen}
                >
                  <svg
                    aria-hidden="true"
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="7" r="4" />
                    <path d="M5 21a7 7 0 0 1 14 0" />
                  </svg>
                  <span>Account</span>
                </button>

                {isProfileDropdownOpen && (
                  <div className="absolute right-0 top-full mt-2 w-48 rounded-md border border-line bg-surface py-1 shadow-lg z-20">
                    <Link to="/profile" onClick={closeMenus} className={menuItemClass}>
                      Profile
                    </Link>
                    <button onClick={handleLogout} className={menuItemClass}>
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  className="flex items-center min-h-11 px-[18px] rounded-full border border-line-strong text-fg text-[15px] hover:border-fg"
                >
                  Sign in
                </Link>
                <Link
                  to="/events"
                  className="flex items-center min-h-11 px-5 rounded-full bg-accent text-accent-fg text-[15px] font-semibold hover:opacity-90"
                >
                  Get tickets
                </Link>
              </>
            )}
          </div>

          {/* Mobile: theme toggle + menu button */}
          <div className="md:hidden flex items-center gap-2">
          <ThemeToggle />
          <button
            onClick={toggleMenu}
            className="flex items-center justify-center h-11 w-11 bg-transparent text-fg focus:outline-none"
            aria-label="Toggle menu"
            aria-expanded={isMenuOpen}
          >
            <svg
              aria-hidden="true"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {isMenuOpen ? (
                <path d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
          </div>
        </nav>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden pb-4 border-t border-line">
            <ul className="flex flex-col pt-2">
              {getNavLinks().map((link) => (
                <li key={link.to}>
                  <NavLink
                    to={link.to}
                    end={link.to === "/"}
                    onClick={closeMenus}
                    className={({ isActive }) =>
                      `block py-3 ${isActive ? "text-accent-text" : "text-fg"} hover:text-accent-text`
                    }
                  >
                    {link.text}
                  </NavLink>
                </li>
              ))}
              {user ? (
                <>
                  <li>
                    <Link to="/profile" onClick={closeMenus} className="block py-3 text-fg hover:text-accent-text">
                      Profile
                    </Link>
                  </li>
                  <li>
                    <button
                      onClick={handleLogout}
                      className="block w-full py-3 text-left bg-transparent text-fg hover:text-accent-text"
                    >
                      Logout
                    </button>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link to="/login" onClick={closeMenus} className="block py-3 text-fg hover:text-accent-text">
                      Sign in
                    </Link>
                  </li>
                  <li>
                    <Link to="/register" onClick={closeMenus} className="block py-3 text-fg hover:text-accent-text">
                      Register
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>
        )}
      </div>
    </header>
  );
}

export default Navbar;
