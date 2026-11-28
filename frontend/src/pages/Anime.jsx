import { useState, useEffect } from "react";
import Moviecard from "../components/Moviecard";
import { getTopAnime, searchAnime } from "../services/animeApi";

const mapJikanAnime = (items = []) =>
  items.map((item) => ({
    id: item.mal_id,
    idMal: item.mal_id,
    episodes: item.episodes,
    title: item.title_english || item.title || "Untitled",
    poster_path: item.images?.jpg?.large_image_url || item.images?.jpg?.image_url || "",
  }));

const fetchJikanTop = async () => {
  const res = await fetch("https://api.jikan.moe/v4/top/anime?page=1&limit=20&sfw=true");
  if (!res.ok) throw new Error(`Jikan error: ${res.status}`);
  const json = await res.json();
  return mapJikanAnime(json.data);
};

const fetchJikanSearch = async (query) => {
  const encoded = encodeURIComponent(query.trim());
  const res = await fetch(`https://api.jikan.moe/v4/anime?q=${encoded}&page=1&limit=20&sfw=true`);
  if (!res.ok) throw new Error(`Jikan error: ${res.status}`);
  const json = await res.json();
  return mapJikanAnime(json.data);
};

function Anime() {
  const [selectedAnime, setSelectedAnime] = useState(null);
  const [streamActive, setStreamActive] = useState(false);
  const [currentEpisode, setCurrentEpisode] = useState(1);
  const [audioType, setAudioType] = useState("sub");
  const [server, setServer] = useState("vidlink");
  const [searchQuery, setSearchQuery] = useState("");
  const [animeList, setAnimeList] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadTopAnime = async () => {
      try {
        const popularAnime = await getTopAnime();
        setAnimeList(popularAnime);
        setError(null);
      } catch (err) {
        console.log("AniList failed, trying Jikan:", err);
        try {
          const fallbackAnime = await fetchJikanTop();
          setAnimeList(fallbackAnime);
          setError(null);
        } catch (fallbackErr) {
          console.log("Jikan also failed:", fallbackErr);
          setError("Failed to load anime. Check your network and try again.");
        }
      } finally {
        setLoading(false);
      }
    };

    loadTopAnime();
  }, []);

  const handleSelectAnime = (anime) => {
    setCurrentEpisode(1);
    setAudioType("sub");
    setServer("vidlink");
    setStreamActive(false);
    setSelectedAnime(anime);
  };

  const handleCloseModal = () => {
    setSelectedAnime(null);
    setStreamActive(false);
    setCurrentEpisode(1);
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim() || loading) return;

    setLoading(true);
    setError(null);
    try {
      const results = await searchAnime(searchQuery);
      setAnimeList(results);
    } catch (err) {
      console.log("AniList search failed, trying Jikan:", err);
      try {
        const fallbackResults = await fetchJikanSearch(searchQuery);
        setAnimeList(fallbackResults);
      } catch (fallbackErr) {
        console.log("Jikan search also failed:", fallbackErr);
        setError("Failed to search anime. Check your network and try again.");
      }
    } finally {
      setLoading(false);
    }
    setSearchQuery("");
  };

  const maxEpisodes = selectedAnime?.episodes || 24;
  const malId = selectedAnime?.idMal || selectedAnime?.id;

  const embedUrl = !selectedAnime
    ? ""
    : server === "vidlink"
    ? `https://vidlink.pro/anime/${malId}/${currentEpisode}/${audioType}?fallback=true`
    : `https://2anime.xyz/embed/${malId}-episode-${currentEpisode}`;

  return (
    <div className="home">
      <form onSubmit={handleSearch} className="search-form">
        <input
          type="text"
          placeholder="Search for Anime......."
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
          {animeList.map((anime) => (
            <Moviecard
              movie={anime}
              key={anime.id}
              onSelect={handleSelectAnime}
            />
          ))}
        </div>
      )}

      {selectedAnime && (
        <div className="player-modal" onClick={handleCloseModal}>
          <div
            className="player-content"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="player-header">
              <div>
                <h3>
                  {selectedAnime.title} — Ep {currentEpisode}
                </h3>
                <span className="player-meta">
                  {audioType.toUpperCase()} • MAL ID: {malId}
                  {selectedAnime.episodes ? ` • ${selectedAnime.episodes} Eps` : ""}
                </span>
              </div>
              <button type="button" onClick={handleCloseModal}>
                X
              </button>
            </div>

            <div className="episode-controls">
              <button
                type="button"
                disabled={currentEpisode <= 1}
                onClick={() => setCurrentEpisode((ep) => Math.max(1, ep - 1))}
              >
                Prev Ep
              </button>

              <span>
                Episode {currentEpisode}
                {selectedAnime.episodes ? ` / ${selectedAnime.episodes}` : ""}
              </span>

              <button
                type="button"
                onClick={() =>
                  setAudioType((prev) => (prev === "sub" ? "dub" : "sub"))
                }
              >
                {audioType.toUpperCase()}
              </button>

              <button
                type="button"
                onClick={() =>
                  setServer((prev) =>
                    prev === "vidlink" ? "backup" : "vidlink"
                  )
                }
              >
                Server: {server === "vidlink" ? "Vidlink" : "Backup"}
              </button>

              <button
                type="button"
                disabled={currentEpisode >= maxEpisodes}
                onClick={() =>
                  setCurrentEpisode((ep) => Math.min(maxEpisodes, ep + 1))
                }
              >
                Next Ep
              </button>

              <button
                type="button"
                className="play-stream-btn"
                onClick={() => setStreamActive(true)}
              >
                {streamActive ? "Reload Stream" : "Play Stream"}
              </button>

              {streamActive && (
                <button
                  type="button"
                  onClick={() => setStreamActive(false)}
                >
                  Stop Frame
                </button>
              )}
            </div>

            <div className="custom-player-stage">
              {!streamActive ? (
                <div className="player-preview-card">
                  {selectedAnime.poster_path && (
                    <img
                      src={selectedAnime.poster_path}
                      alt={selectedAnime.title}
                      className="player-preview-poster"
                    />
                  )}
                  <div className="player-preview-details">
                    <h4>
                      {selectedAnime.title} — Episode {currentEpisode}
                    </h4>
                    <p>
                      Pick your episode, SUB/DUB audio, or server above, then press Play Stream to mount the player—or open directly in a new tab if blocked.
                    </p>
                    <div className="player-preview-actions">
                      <button
                        type="button"
                        className="play-stream-btn"
                        onClick={() => setStreamActive(true)}
                      >
                        Play Stream
                      </button>
                      <a
                        href={embedUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="player-external-link"
                      >
                        Open in New Tab
                      </a>
                    </div>
                  </div>
                </div>
              ) : (
                <iframe
                  key={`${selectedAnime.id}-${currentEpisode}-${audioType}-${server}`}
                  src={embedUrl}
                  title={`${selectedAnime.title} Episode ${currentEpisode} (${audioType})`}
                  width="100%"
                  height="460"
                  frameBorder="0"
                  allow="autoplay; fullscreen; picture-in-picture"
                  allowFullScreen
                />
              )}
            </div>

            <p className="embed-fallback-note">
              Stuck or blocked? Switch server, toggle SUB/DUB, or{" "}
              <a href={embedUrl} target="_blank" rel="noopener noreferrer">
                open stream in a new tab
              </a>
              .
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default Anime;