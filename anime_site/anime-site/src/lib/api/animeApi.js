import { supabaseApi } from "./axios";

export const animeApi = {
  // Получить все аниме
  getAll: async (params = {}) => {
    const { limit = 20, offset = 0, search = "", genre = "" } = params;

    let url = "/anime?select=*";

    if (search) {
      url += `&or=(title.ilike.%${search}%,title_english.ilike.%${search}%)`;
    }

    if (genre) {
      url += `&genre.cs.{${genre}}`;
    }

    url += `&limit=${limit}&offset=${offset}&order=created_at.desc`;

    const response = await supabaseApi.get(url);
    return response.data;
  },

  // Получить аниме по ID
  getById: async (id) => {
    const response = await supabaseApi.get(`/anime?id=eq.${id}&select=*`);
    return response.data && response.data.length > 0 ? response.data[0] : null;
  },

  // Поиск аниме
  search: async (query) => {
    const response = await supabaseApi.get(
      `/anime?or=(title.ilike.%${query}%,title_english.ilike.%${query}%)&select=*&limit=10`
    );
    return response.data;
  },

  // Получить популярные аниме
  getPopular: async () => {
    const response = await supabaseApi.get(
      "/anime?select=*&order=rating.desc&limit=6"
    );
    return response.data;
  },

  // Получить по жанру
  getByGenre: async (genre) => {
    const response = await supabaseApi.get(
      `/anime?genre.cs.{${genre}}&select=*&limit=10`
    );
    return response.data;
  },
};
