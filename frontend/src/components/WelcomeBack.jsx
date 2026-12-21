import axios from "axios";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function WelcomeBack() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const onLogin = async (e) => {
    try {
      e.preventDefault();
      if (email === "") return setError("Email is required");
      if (password === "") return setError("Password is required");
      const res = await axios.post(
        "https://fullstack-moses.onrender.com/users/login",
        {
          name,
          email,
          password,
        },
      );
      localStorage.setItem("token", res.data);
      navigate("/user");
      setEmail("");
      setPassword("");
    } catch (err) {
      console.log(err.message);
    }
  };

  return (
    <div>
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <p>{name}</p>
      <form onSubmit={onLogin}>
        <label>Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button type="submit">Login</button>
      </form>
      {error ? (
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            border: "1px solid #000",
            padding: "20px",
          }}
        >
          {error}
          <button onClick={() => setError("")}>OK</button>
        </div>
      ) : null}
      <Link to="/users">Users</Link>
    </div>
  );
}

export default WelcomeBack;
