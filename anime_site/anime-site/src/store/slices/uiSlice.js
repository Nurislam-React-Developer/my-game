import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  theme: "dark",
  sidebarOpen: false,
  searchModalOpen: false,
  notifications: [],
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },
    closeSidebar: (state) => {
      state.sidebarOpen = false;
    },
    toggleSearchModal: (state) => {
      state.searchModalOpen = !state.searchModalOpen;
    },
  },
});

export const { toggleSidebar, closeSidebar, toggleSearchModal } =
  uiSlice.actions;
export default uiSlice.reducer;
