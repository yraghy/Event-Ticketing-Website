import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../../stylesheets/profile.css";
import { format } from 'date-fns';

function Profile() {
    const [user, setUser] = useState(null);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        const fetchUserProfile = async () => {
            try {
                const response = await axios.get("http://localhost:8000/api/v1/users/profile", {
                    withCredentials: true,
                });
                setUser(response.data);
            } catch(error) {
                setError("Failed to fetch user profile. Please try again.");
                console.log(error);
            }
        };

        fetchUserProfile();
    }, []);

    const handleDeleteAccount = async () => {
        if (window.confirm("Are you sure you want to delete your account? This action cannot be undone.")) {
            try {
                await axios.delete("http://localhost:8000/api/v1/users/profile", {
                    withCredentials: true
                });
                navigate("/");
            } catch (error) {
                setError("Failed to delete account. Please try again.");
                console.log(error);
            }
        }
    };

    const handleLogout = async () => {
        try {
            await axios.post("http://localhost:8000/api/v1/users/logout", {}, {
                withCredentials: true
            });
            navigate("/login");
        } catch (error) {
            setError("Failed to logout. Please try again.");
            console.log(error);
        }
    };

    if (error) {
        return <div className="error-message">{error}</div>;
    }

    if (!user) {
        return <div className="loading-message">Loading profile...</div>;
    }

    return (
        <div className="profile-container">
            <div className="profile-card">
                <div className="profile-header">
                    <img
                        src={user.profilePicture || "https://via.placeholder.com/150"}
                        alt="Profile"
                        className="profile-picture"
                    />
                </div>

                <div className="profile-info">
                    <h2 className="profile-name">{user.name}</h2>
                    <p className="profile-email">{user.email}</p>

                    <div className="profile-meta">
                        <div className="meta-item">
                            <span className="meta-label">Role:</span>
                            <span className={`meta-value role-${user.role.toLowerCase().replace(' ', '-')}`}>
                                {user.role}
                            </span>
                        </div>
                        <div className="meta-item">
                            <span className="meta-label">Member since:</span>
                            <span className="meta-value">
                                {user.createdAt ? format(new Date(user.createdAt), 'MMMM yyyy') : 'N/A'}
                            </span>
                        </div>
                    </div>

                    <div className="stats-container">
                        <div className="stat-card">
                            <div className="stat-value">0</div>
                            <div className="stat-label">Upcoming Events</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-value">0</div>
                            <div className="stat-label">Past Events</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-value">0</div>
                            <div className="stat-label">Saved Events</div>
                        </div>
                    </div>
                </div>

                <div className="profile-actions">
                    <button
                        className="edit-btn"
                        onClick={() => navigate("/profile/edit")}
                    >
                        Edit Profile
                    </button>
                    <button className="logout-btn" onClick={handleLogout}>
                        Logout
                    </button>
                    {user.role === "Standard User" && (
                        <button className="delete-btn" onClick={handleDeleteAccount}>
                            Delete Account
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Profile;