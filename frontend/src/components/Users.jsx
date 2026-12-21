import axios from "axios";
import { useEffect, useState } from "react";
import { BarLoader } from "react-spinners";

function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await axios.get(
          "https://fullstack-moses.onrender.com/users/",
        );
        setUsers(res.data);
        setLoading(false);
        setError(null);
      } catch (err) {
        setUsers([]);
        setLoading(false);
        setError(err.message);
      }
    };
    fetchUsers();
  }, []);

  console.log(users);

  if (error !== null) return <p>{error}</p>;
  return (
    <div>
      <h1>Users</h1>
      {loading ? (
        <BarLoader />
      ) : (
        <>
          {users.map((user) => (
            <div
              key={user.id}
              style={{ border: "1px solid black", padding: 10, margin: 10 }}
            >
              <p>Email: {user.email}</p>
              <p>Role: {user.role}</p>
            </div>
          ))}
        </>
      )}
    </div>
  );
}

export default Users;
