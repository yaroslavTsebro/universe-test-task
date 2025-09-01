import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "../api/client";

interface AuthState {
  token: string | null;
  user: { id?: string; email?: string } | null;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  token: localStorage.getItem("token"),
  user: null,
  loading: false,
  error: null,
};

export const login = createAsyncThunk(
  "auth/login",
  async (data: { email: string; password: string }) => {
    const res = await api.api.authControllerLogin(data);
    localStorage.setItem("token", res.data?.data?.token || "");
    api.setSecurityData(res.data?.data?.token || null);
    return res.data;
  }
);

export const register = createAsyncThunk(
  "auth/register",
  async (data: { email: string; password: string }) => {
    const res = await api.api.authControllerRegister(data);
    return res.data;
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout: (state) => {
      state.token = null;
      state.user = null;
      localStorage.removeItem("token");
      api.setSecurityData(null);
    },
  },
  extraReducers: (builder) => {
    builder.addCase(login.fulfilled, (state, action) => {
      state.token = action.payload.data?.token || null;
      state.user = action.payload.data?.user || null;
    });
  },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;
