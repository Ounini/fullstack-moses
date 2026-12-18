import axios from "axios";
import { useEffect, useState } from "react";

export default function useFetch(url) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // fetching data, custom hook, error handling

  useEffect(() => {
    const fetchData = async (url) => {
      try {
        const res = await axios.get(url);
        setData(res.data);
        setError("");
        setLoading(false);
      } catch (err) {
        setData([]);
        setLoading(false);
        setError(err.message);
      }
    };
    fetchData(url);
  }, [url]);

  return { data, loading, error };
}
