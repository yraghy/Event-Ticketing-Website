import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../../stylesheets/AdminUsersPage.css";

const AdminUsersPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        const response = await axios.get("http://localhost:8000/api/v1/users", {
          withCredentials: true, // Ensures cookies are sent with the request
        });
        setUsers(response.data);
        setError(null);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to fetch users");
        if (err.response?.status === 403) {
          // Handle unauthorized access
          navigate("/login");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [navigate]);

  const handleUpdateRole = (user) => {
    navigate(`/admin/users/edit/${user._id}`, {
      state: { user },
    });
  };

  const handleDeleteUser = (user) => {
    navigate(`/admin/users/delete/${user._id}`, {
      state: { user },
    });
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container">
        <div className="error-alert">{error}</div>
      </div>
    );
  }

  return (
    <div className="container">
      <h1 className="page-title">User Management</h1>
      <table className="users-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Date Joined</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user._id}>
              <td>{user.name}</td>
              <td>{user.email}</td>
              <td>{user.role}</td>
              <td>{new Date(user.createdAt).toLocaleDateString()}</td>
              <td className="action-buttons">
                <button
                  className="btn btn-edit"
                  onClick={() => handleUpdateRole(user)}
                >
                  Update Role
                </button>
                <button
                  className="btn btn-delete"
                  onClick={() => handleDeleteUser(user)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AdminUsersPage;
