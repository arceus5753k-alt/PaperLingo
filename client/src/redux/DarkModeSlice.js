import { createSlice } from "@reduxjs/toolkit";

const getInitialMode = () => {
  try {
    const saved = localStorage.getItem("themeMode");
    if (saved === "light" || saved === "dark") return saved;
  } catch {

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

      }
    },
  },
});

export const { setMode } = darkModeSlice.actions;
export default darkModeSlice.reducer;