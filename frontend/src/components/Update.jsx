import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Update() {
  const navigate = useNavigate();
  const [role, setRole] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState(null);

  const token = localStorage.getItem("token");

  const updateUser = async (e) => {
    e.preventDefault();
    try {
      await axios.put(
        "https://fullstack-moses.onrender.com/users/user/update",
        { role },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setMessage("User Updated");
      setTimeout(() => {
        navigate("/user");
      }, 10000);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form onSubmit={updateUser}>
      <input
        placeholder="Update Role"
        value={role}
        onChange={(e) => setRole(e.target.value)}
      />
      <button type="submit">Update User</button>
      {message ? <p>{message}</p> : null}
      {error ? <p>{error}</p> : null}
    </form>
  );
}

export default Update;
