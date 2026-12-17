import { createSlice } from "@reduxjs/toolkit";

const getInitialMode = () => {
  try {
    const saved = localStorage.getItem("themeMode");
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // Ignore storage errors.
  }
  return "dark";
};

const darkModeSlice = createSlice({
  name: "global",
  initialState: {
    mode: getInitialMode(),
  },
  reducers: {
    setMode: (state) => {
      state.mode = state.mode === "light" ? "dark" : "light";
      try {
        localStorage.setItem("themeMode", state.mode);
      } catch {
        // Ignore storage errors.
      }
    },
  },
});

export const { setMode } = darkModeSlice.actions;
export default darkModeSlice.reducer;