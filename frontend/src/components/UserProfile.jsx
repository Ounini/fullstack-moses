import { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ThemeContext } from "../context/ThemeContext";
import axios from "axios";
import { BarLoader } from "react-spinners";

function UserPrfoile() {
  const navigate = useNavigate();
  const [user, setUser] = useState({});
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(true);
  const { theme, setTheme } = useContext(ThemeContext);
  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await axios.get(
          "https://fullstack-moses.onrender.com/users/user",
          {
            headers: { Authorization: `Bearer ${token} ` },
          },
        );
        console.log(res.data);
        setUser(res.data.user);
        setLoading(false);
      } catch (err) {
        console.log(err.message);
        setLoading(false);
      }
    };
    fetchUser();
  }, [token]);

  const deleteUser = async () => {
    try {
      await axios.delete(
        "https://fullstack-moses.onrender.com/users/user/delete",
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      setMessage("User deleted");
      setTimeout(() => {
        navigate("/users");
      }, 5000);
    } catch (err) {
      console.log(err.messsage);
    }
  };

  return (
    <>
      <h1>Welcome {name} </h1>
      <Link to="/">To Home</Link>
      <Link to={-1}>To Back previous Page</Link>

      <button
        onClick={() => setTheme(theme === "light" ? "dark" : "light")}
        style={{
          background: theme === "light" ? "#fff" : "#333",
          color: theme === "light" ? "#000" : "#fff",
        }}
      >
        change button color
      </button>
      {loading ? (
        <BarLoader />
      ) : (
        <div>
          <h1>Name: {user.name}</h1>
          <p>Email: {user.email}</p>
          <p>Role: {user.role}</p>
          <button onClick={deleteUser}>Delete Account</button>
        </div>
      )}
      {message ? <p>{message}</p> : null}
      <Link to="/update">Update User</Link>
    </>
  );
}

export default UserPrfoile;
