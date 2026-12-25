import { combineReducers, configureStore } from "@reduxjs/toolkit";
import { persistStore, persistReducer, createTransform } from "redux-persist";
import { IS_EDITING } from "../utils/siteEditor";
// Custom storage wrapper — fixes Vite ESM/CJS resolution issue with redux-persist/lib/storage
const browserStorage = {
    getItem: (key) => Promise.resolve(window.localStorage.getItem(key)),
    setItem: (key, value) => Promise.resolve(window.localStorage.setItem(key, value)),
    removeItem: (key) => Promise.resolve(window.localStorage.removeItem(key)),
};

// The website inside the admin's editor is a guest that remembers nothing: it must not touch the real sessions
const noStorage = {
    getItem: () => Promise.resolve(null),
    setItem: () => Promise.resolve(),
    removeItem: () => Promise.resolve(),
};
const storage = IS_EDITING ? noStorage : browserStorage;

import authReducer from "./slices/authSlice";
import tokenReducer from "./slices/tokenSlice";
import adminSessionReducer from "./slices/adminSessionSlice";

// Access tokens live in memory only, never in localStorage (a script running on the page could read them there).
// Only who is logged in (the user profiles) survives a reload; the session itself is restored from the HttpOnly refresh
// cookies by SessionRestore. Outbound also strips tokens that older builds had persisted.
const stripAdminToken = createTransform(
    (state) => ({ ...state, accessToken: null }),
    (state) => ({ ...state, accessToken: null }),
    { whitelist: ["adminSession"] }
);

// A customer viewed by an admin ("View as customer", user.impersonated) is never saved: the view-only session lives in
// memory and ends on reload, so nothing of it may come back from localStorage.
const skipImpersonatedUser = createTransform(
    (state) => (state?.user?.impersonated ? { ...state, user: null, isAuthenticated: false } : state),
    (state) => (state?.user?.impersonated ? { ...state, user: null, isAuthenticated: false } : state),
    { whitelist: ["auth"] }
);

const persistConfig = {
    key: "root",
    storage,
    whitelist: ["auth", "adminSession"], // never "token"
    transforms: [stripAdminToken, skipImpersonatedUser],
};

const rootReducer = combineReducers({
    auth: authReducer,
    token: tokenReducer,
    adminSession: adminSessionReducer,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
    reducer: persistedReducer,
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: {
                // Ignore these action types for redux-persist
                ignoredActions: ["persist/PERSIST", "persist/REHYDRATE", "persist/REGISTER"],
            },
        }),
});

export const persistor = persistStore(store);
