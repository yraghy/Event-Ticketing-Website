import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../../stylesheets/Admin.css";

function Admin() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const checkAdminAndFetchUsers = async () => {
      setLoading(true);

      // Get user role and token
      const token = localStorage.getItem("token");
      const role = localStorage.getItem("role");

      // Check if user is admin before making the request
      if (!token) {
        setError("Please log in to access this page");
        setLoading(false);
        setTimeout(() => navigate("/login"), 2000);
        return;
      }

      if (role !== "System Admin") {
        setError("Unauthorized: Only System Admins can view this page");
        setLoading(false);
        return;
      }

      try {
        const response = await axios.get("http://localhost:8000/api/v1/users", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        // Check if response contains data
        if (response.data) {
          setUsers(Array.isArray(response.data) ? response.data : []);
        } else {
          console.warn("Response data is empty or undefined");
          setUsers([]);
        }
        setLoading(false);
      } catch (err) {
        console.error("Error details:", {
          message: err.message,
          status: err.response?.status,
          data: err.response?.data,
        });

        if (err.response && err.response.status === 401) {
          setError("Unauthorized: Only System Admins can view this page");
          setTimeout(() => navigate("/login"), 2000);
        } else {
          setError(`Failed to fetch users: ${err.message}`);
        }
        setLoading(false);
      }
    };

    checkAdminAndFetchUsers();
  }, [navigate]);

  return (
    <div className="admin-container">
      <h1>Admin Page</h1>

      {loading && <p>Loading users...</p>}
      {error && <p className="error-message">{error}</p>}

      {!loading && users.length === 0 && !error && <p>No users found.</p>}

      {users.length > 0 && (
        <table className="users-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Created At</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user._id}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>{user.role}</td>
                <td>{new Date(user.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Admin;
