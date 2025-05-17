import React, { useEffect, useState } from "react";
import axios from "axios";
import "../../stylesheets/profile.css";

function Profile() {
    const [user, setUser] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchUserProfile = async () => {
            try {
                const response = await axios.get("http://localhost:8000/api/v1/auth/profile", {
                    withCredentials: true,
                });
                setUser(response.data);
            } catch(error) {
                setError("Failed to fetch user profile. Please try again.");
            }
        };

        fetchUserProfile();
    }, []);

    if (error) {
        return <div className="error-message">{error}</div>;
    }

    if (!user) {
        return <div className="loading-message">Loading profile...</div>;
    }

    return (
        <div className="profile-container">
            <div className="profile-card">
                <img
                    src={user.profilePicture || "https://via.placeholder.com/120"}
                    alt="Profile"
                    className="profile-picture"
                />
                <h2 className="profile-name">{user.name}</h2>
                <p className="profile-email">{user.email}</p>
                <span className="profile-role">{user.role}</span>
                <div className="profile-actions">
                    <button className="edit-btn">Edit Profile</button>
                    <button className="delete-btn">Delete Account</button>
                </div>
            </div>
        </div>
    );
}

export default Profile;