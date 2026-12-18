import { useEffect, useState } from "react";
import useFetch from "../hooks/useFetch";
import { BarLoader } from "react-spinners";

function Counter() {
  const [count, setCount] = useState(0);
  const { data, loading, error } = useFetch(
    "https://jsonplaceholder.typicode.com/posts",
  );
  const isLoggedIn = true;

  useEffect(() => {
    document.title = `You have counted ${count} times`;
  }, [count]);

  return (
    <div>
      {loading ? <BarLoader size="100px" /> : null}
      {error !== "" ? <p>{error}</p> : null}
      {isLoggedIn ? <p>Welcome back</p> : <p>Please Log In</p>}
      {isLoggedIn && <p>Welcome Back</p>}
      <p>{count}</p>
      <button onClick={() => setCount(count + 1)}>Add</button>
      <button onClick={() => setCount(count - 1)}>Sub</button>
      <ul>
        {data.slice(0, 5).map((post) => (
          <li key={post.id}>{post.title}</li>
        ))}
      </ul>
    </div>
  );
}

export default Counter;
