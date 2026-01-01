import { configureStore } from "@reduxjs/toolkit";
import animeReducer from "./slices/animeSlice";
import uiReducer from "./slices/uiSlice";

export const store = configureStore({
  reducer: {
    anime: animeReducer,
    ui: uiReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ["persist/PERSIST"],
      },
    }),
});
