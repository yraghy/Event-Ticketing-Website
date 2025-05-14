import React, { useState, useRef, useEffect } from "react";

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const profileDropdownRef = useRef(null);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const toggleProfileDropdown = () => {
    setIsProfileDropdownOpen(!isProfileDropdownOpen);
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

  return (
    <div className="w-full bg-white shadow-md">
      <div className="container mx-auto px-4">
        <nav className="flex items-center justify-between h-16">
          {/* Logo */}
          <a href="/" className="text-xl font-bold text-yellow-500">
            Logo
          </a>

          {/* Mobile Menu Button */}
          <button
            onClick={toggleMenu}
            className="md:hidden focus:outline-none"
            aria-label="Toggle menu"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6 text-gray-700"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              {isMenuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>

          {/* Desktop Navigation Links */}
          <ul className="hidden md:flex space-x-8">
            <li>
              <a
                href="/"
                className="text-gray-700 hover:text-yellow-500 transition-colors"
              >
                Home
              </a>
            </li>
            <li>
              <a
                href="/create-event"
                className="text-gray-700 hover:text-yellow-500 transition-colors"
              >
                Create Event
              </a>
            </li>
            <li>
              <a
                href="/profile"
                className="text-gray-700 hover:text-yellow-500 transition-colors"
              >
                My Profile
              </a>
            </li>
            <li>
              <a
                href="/contact"
                className="text-gray-700 hover:text-yellow-500 transition-colors"
              >
                Contact Us
              </a>
            </li>
          </ul>

          {/* Profile Icon with Dropdown (desktop) */}
          <div className="hidden md:flex items-center" ref={profileDropdownRef}>
            <button
              onClick={toggleProfileDropdown}
              className="p-2 rounded-full hover:bg-yellow-50 focus:outline-none"
              aria-label="Account options"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6 text-gray-700"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
            </button>

            {/* Profile dropdown */}
            {isProfileDropdownOpen && (
              <div className="absolute right-4 mt-36 w-48 bg-white rounded-md shadow-lg py-1 z-10 border border-gray-200">
                <a
                  href="/Login"
                  className="block px-4 py-2 text-sm text-gray-700 hover:bg-yellow-50 hover:text-yellow-500"
                >
                  Login
                </a>
                <a
                  href="/register"
                  className="block px-4 py-2 text-sm text-gray-700 hover:bg-yellow-50 hover:text-yellow-500"
                >
                  Register
                </a>
              </div>
            )}
          </div>
        </nav>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-200">
            <ul className="flex flex-col space-y-4">
              <li>
                <a
                  href="/"
                  className="block text-gray-700 hover:text-yellow-500 transition-colors"
                >
                  Home
                </a>
              </li>
              <li>
                <a
                  href="/create-event"
                  className="block text-gray-700 hover:text-yellow-500 transition-colors"
                >
                  Create Event
                </a>
              </li>
              <li>
                <a
                  href="/profile"
                  className="block text-gray-700 hover:text-yellow-500 transition-colors"
                >
                  My Profile
                </a>
              </li>
              <li>
                <a
                  href="/signin"
                  className="block text-gray-700 hover:text-yellow-500 transition-colors"
                >
                  Login
                </a>
              </li>
              <li>
                <a
                  href="/register"
                  className="block text-gray-700 hover:text-yellow-500 transition-colors"
                >
                  Register
                </a>
              </li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

export default Navbar;
