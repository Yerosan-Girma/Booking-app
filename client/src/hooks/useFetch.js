
import { useState, useEffect } from 'react';
const useFetch = (url) => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);  

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await fetch(url);
                const json = await res.json();
                setData(json);
            } catch (error) {
                setError(true);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [url]);
    return { data, loading, error };
}

const reFetch = async () => {
    try {
        const res = await fetch(url);
        const json = await res.json();
        setData(json);
    } catch (error) {
        setError(true);
    } finally {
        setLoading(false);
    };
    return { data, loading, error, reFetch };
}
export default useFetch;