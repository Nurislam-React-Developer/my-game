import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { animeApi } from "@/lib/api/animeApi";

// Async thunks
export const fetchAnimes = createAsyncThunk(
  "anime/fetchAnimes",
  async (params = {}, { rejectWithValue }) => {
    try {
      const data = await animeApi.getAll(params);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchAnimeById = createAsyncThunk(
  "anime/fetchAnimeById",
  async (id, { rejectWithValue }) => {
    try {
      const data = await animeApi.getById(id);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const searchAnimes = createAsyncThunk(
  "anime/searchAnimes",
  async (query, { rejectWithValue }) => {
    try {
      const data = await animeApi.search(query);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const fetchPopularAnimes = createAsyncThunk(
  "anime/fetchPopularAnimes",
  async (_, { rejectWithValue }) => {
    try {
      const data = await animeApi.getPopular();
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

const initialState = {
  animes: [],
  popularAnimes: [],
  currentAnime: null,
  searchResults: [],
  loading: false,
  error: null,
  filters: {
    genre: "",
    status: "",
    search: "",
  },
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
  },
};

const animeSlice = createSlice({
  name: "anime",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearSearchResults: (state) => {
      state.searchResults = [];
    },
    setCurrentAnime: (state, action) => {
      state.currentAnime = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch animes
      .addCase(fetchAnimes.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAnimes.fulfilled, (state, action) => {
        state.loading = false;
        state.animes = action.payload;
      })
      .addCase(fetchAnimes.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch anime by id
      .addCase(fetchAnimeById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAnimeById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentAnime = action.payload;
      })
      .addCase(fetchAnimeById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Search animes
      .addCase(searchAnimes.pending, (state) => {
        state.loading = true;
      })
      .addCase(searchAnimes.fulfilled, (state, action) => {
        state.loading = false;
        state.searchResults = action.payload;
      })
      .addCase(searchAnimes.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Popular animes
      .addCase(fetchPopularAnimes.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPopularAnimes.fulfilled, (state, action) => {
        state.loading = false;
        state.popularAnimes = action.payload;
      })
      .addCase(fetchPopularAnimes.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, setFilters, clearSearchResults, setCurrentAnime } =
  animeSlice.actions;
export default animeSlice.reducer;
