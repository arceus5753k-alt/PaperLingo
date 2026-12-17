import { createSlice } from "@reduxjs/toolkit";
import Cookies from "js-cookie";

const loadUserInfo = () => {
    try {
        const stored = localStorage.getItem("user");
        if (stored) {
            return JSON.parse(stored);
        }
        const cookieUser = Cookies.get("userInfo");
        if (cookieUser) {
            const parsed = JSON.parse(cookieUser);
            localStorage.setItem("user", JSON.stringify(parsed));
            Cookies.remove("userInfo");
            return parsed;
        }
    } catch {
        localStorage.removeItem("user");
        Cookies.remove("userInfo");
    }
    return null;
};

const userSlice = createSlice({
    name: "user",
    initialState: {
        userInfo: loadUserInfo(),
    },
    reducers: {
        setUser: (state, action) => {
            state.userInfo = action.payload;
            try {
                // Store in localStorage so large base64 avatars do not overflow 4KB cookie limits.
                localStorage.setItem("user", JSON.stringify(action.payload));
                Cookies.remove("userInfo");
            } catch {
                // Ignore storage quota errors if avatar is very large.
            }
        },
        clearUser: (state) => {
            state.userInfo = null;
            localStorage.removeItem("user");
            Cookies.remove("userInfo");
        },
    },
});

export const { setUser, clearUser } = userSlice.actions;
export const selectUserInfo = (state) => state.user.userInfo;
export default userSlice.reducer;