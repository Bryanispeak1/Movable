import { useState, useEffect } from "react";
import Moviecard from "../components/Moviecard";

const isAnimationShow = (show) => {
  if (!show) return false;
  const genres = Array.isArray(show.genres) ? show.genres : [];
  return show.type === "Animation" || genres.includes("Animation");
};

const mapTvmazeShows = (items = []) =>
  items.map((entry) => {
    const show = entry.show || entry;
    const cleanSummary = show.summary
      ? show.summary.replace(/<[^>]+>/g, "").trim()
      : "No description available for this title.";

    return {
      id: show.id,
      title: show.name || "Untitled",
      poster_path: show.image?.medium || show.image?.original || "",
      release_date: show.premiered || "",
      rating: show.rating?.average ?? null,
      network: show.network?.name || show.webChannel?.name || "",
      synopsis: cleanSummary,
    };
  });

const fetchTvmazeAnimeList = async () => {
  const res = await fetch("https://api.tvmaze.com/shows?page=0");
  if (!res.ok) throw new Error(`TVmaze error: ${res.status}`);
  const data = await res.json();
  const animated = (data || []).filter(isAnimationShow);
  return mapTvmazeShows(animated.slice(0, 20));
};

const fetchTvmazeAnimeSearch = async (query) => {
  const encoded = encodeURIComponent(query.trim());
  const res = await fetch(`https://api.tvmaze.com/search/shows?q=${encoded}`);
  if (!res.ok) throw new Error(`TVmaze error: ${res.status}`);
  const data = await res.json();
  const animatedEntries = (data || []).filter((entry) =>
    isAnimationShow(entry.show || entry)
  );
  const chosen = animatedEntries.length > 0 ? animatedEntries : data || [];
  return mapTvmazeShows(chosen.slice(0, 20));
};

function Anime() {
  const [selectedItem, setSelectedItem] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [items, setItems] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAnime = async () => {
      try {
        const list = await fetchTvmazeAnimeList();
        setItems(list);
        setError(null);
      } catch (err) {
        console.log("TVmaze anime load failed:", err);
        setError("Failed to load anime shows. Check your connection and try again.");
      } finally {
        setLoading(false);
      }
    };

    loadAnime();
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim() || loading) return;

    setLoading(true);
    setError(null);
    try {
      const results = await fetchTvmazeAnimeSearch(searchQuery);
      setItems(results);
    } catch (err) {
      console.log("TVmaze anime search failed:", err);
      setError("Failed to search anime shows. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
    setSearchQuery("");
  };

  return (
    <div className="home">
      <form onSubmit={handleSearch} className="search-form">
        <input
          type="text"
          placeholder="Search for anime......."
          className="search-input"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <button type="submit" className="search-button">
          Search
        </button>
      </form>

      {error && <div className="error-message">{error}</div>}

      {loading ? (
        <div className="loading">Loading......</div>
      ) : (
        <div className="movies-grid">
          {items.map((item) => (
            <Moviecard
              movie={item}
              key={item.id}
              onSelect={(chosen) => setSelectedItem(chosen)}
            />
          ))}
        </div>
      )}

      {selectedItem && (
        <div className="player-modal" onClick={() => setSelectedItem(null)}>
          <div className="player-content" onClick={(e) => e.stopPropagation()}>
            <div className="player-header">
              <div>
                <h3>{selectedItem.title}</h3>
                <span className="player-meta">
                  {selectedItem.release_date ? `${selectedItem.release_date.slice(0, 4)}` : "Catalog Entry"}
                  {selectedItem.network ? ` • ${selectedItem.network}` : ""}
                  {selectedItem.rating ? ` • Rating: ${selectedItem.rating}` : ""}
                </span>
              </div>
              <button type="button" onClick={() => setSelectedItem(null)}>
                X
              </button>
            </div>

            <div className="custom-player-stage">
              <div className="player-preview-card">
                {selectedItem.poster_path && (
                  <img
                    src={selectedItem.poster_path}
                    alt={selectedItem.title}
                    className="player-preview-poster"
                  />
                )}
                <div className="player-preview-details">
                  <h4>{selectedItem.title}</h4>
                  <p className="anime-synopsis">{selectedItem.synopsis}</p>
                  <div className="player-preview-actions">
                    <button
                      type="button"
                      className="player-external-link"
                      onClick={() => setSelectedItem(null)}
                    >
                      Close Preview
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Anime;