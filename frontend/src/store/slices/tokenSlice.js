import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  accessToken: null,
  // "View as customer" (memory only, like the token): { name, email, expiresAt, returnTo } while an admin views the
  // site as a customer with a view-only token; null otherwise
  impersonation: null,
};

const tokenSlice = createSlice({
  name: "token",
  initialState,
  reducers: {
    setAccessToken(state, action) {
      state.accessToken = action.payload;
    },

    clearAccessToken(state) {
      state.accessToken = null;
      state.impersonation = null;
    },

    setImpersonation(state, action) {
      state.impersonation = action.payload;
    },
  },
});

export const { setAccessToken, clearAccessToken, setImpersonation } = tokenSlice.actions;
export default tokenSlice.reducer;
