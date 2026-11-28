const ANILIST_URL = "https://graphql.anilist.co";

const ANIME_QUERY = `
  query ($page: Int, $perPage: Int, $search: String) {
    Page(page: $page, perPage: $perPage) {
      media(type: ANIME, sort: POPULARITY_DESC, search: $search) {
        id
        idMal
        title {
          romaji
          english
        }
        episodes
        coverImage {
          large
        }
      }
    }
  }
`;

const mapMedia = (items = []) =>
  items.map((item) => ({
    id: item.id,
    idMal: item.idMal,
    episodes: item.episodes,
    title: item.title?.english || item.title?.romaji || "Untitled",
    poster_path: item.coverImage?.large || "",
  }));

export const getTopAnime = async (page = 1, perPage = 20) => {
  const res = await fetch(ANILIST_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      query: ANIME_QUERY,
      variables: { page, perPage },
    }),
  });

  if (!res.ok) throw new Error(`AniList error: ${res.status}`);
  const json = await res.json();
  return mapMedia(json.data?.Page?.media);
};

export const searchAnime = async (search, page = 1, perPage = 20) => {
  const res = await fetch(ANILIST_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      query: ANIME_QUERY,
      variables: { search, page, perPage },
    }),
  });

  if (!res.ok) throw new Error(`AniList error: ${res.status}`);
  const json = await res.json();
  return mapMedia(json.data?.Page?.media);
};