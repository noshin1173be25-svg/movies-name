import { useState } from "react";
import "./App.css";

const API_KEY = "27764ecd";

const App = () => {
  const [search, setSearch] = useState("");
  const [result, setResult] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function searchMovie(e) {
    e.preventDefault();

    if (!search.trim()) {
      setError("Please enter a movie name!");
      setResult([]);
      return;
    }

    setLoading(true);
    setError("");
    setResult([]);

    const url = `https://www.omdbapi.com/?apikey=${API_KEY}&s=${encodeURIComponent(search.trim())}`;

    try {
      const controller = new AbortController();

      const timeout = setTimeout(() => {
        controller.abort();
      }, 15000);

      let res;

      try {
        res = await fetch(url, {
          signal: controller.signal,
        });
      } finally {
        clearTimeout(timeout);
      }

      const data = await res.json();

      if (!res.ok) {
        throw new Error("HTTP error: " + res.status);
      }

      if (data.Response === "False") {
        throw new Error(data.Error);
      }

      setResult(data.Search || []);

    } catch (err) {
      if (err.name === "AbortError") {
        setError("Request timed out!");
      } else {
        setError(err.message || "Something went wrong!");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container">
      <h1>🎬 Movie Search App</h1>

      <form onSubmit={searchMovie}>
        <input
          type="search"
          placeholder="Search your favourite movie..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <button type="submit" disabled={loading}>
          {loading ? "Searching..." : "Search"}
        </button>
      </form>

      {loading && <h2 className="loading">Loading movies...</h2>}

      {error && <h3 className="error">{error}</h3>}

      <div className="movie-list">
        {result.map((movie) => (
          <div className="movie" key={movie.imdbID}>
            <img
              src={
                movie.Poster !== "N/A"
                  ? movie.Poster
                  : "https://placehold.co/300x450?text=No+Poster"
              }
              alt={movie.Title}
            />

            <div className="movie-info">
              <h3>{movie.Title}</h3>
              <p>Year: {movie.Year}</p>
              <p>Type: {movie.Type}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default App;