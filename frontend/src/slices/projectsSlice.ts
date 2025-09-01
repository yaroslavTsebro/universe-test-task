import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "../api/client";

interface ProjectsState {
  items: any[];
  loading: boolean;
  error: string | null;
}

const initialState: ProjectsState = {
  items: [],
  loading: false,
  error: null,
};

// Хелпер для обработки ошибок
const formatError = (payload: any, fallback: string) => {
  if (Array.isArray(payload?.message)) {
    return payload.message.join(", ");
  }
  if (typeof payload?.message === "string") {
    return payload.message;
  }
  return fallback;
};

export const fetchProjects = createAsyncThunk(
  "projects/fetch",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.api.projectsControllerFindAll();
      return res.data?.data || [];
    } catch (err: any) {
      return rejectWithValue(err.response?.data || { message: ["Помилка завантаження"] });
    }
  }
);

export const addProject = createAsyncThunk(
  "projects/add",
  async (repoPath: string, { rejectWithValue }) => {
    try {
      const res = await api.api.projectsControllerCreate({ repoPath });
      return res.data?.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data || { message: ["Помилка додавання"] });
    }
  }
);

export const deleteProject = createAsyncThunk(
  "projects/delete",
  async (id: string, { rejectWithValue }) => {
    try {
      await api.api.projectsControllerRemove(id);
      return id;
    } catch (err: any) {
      return rejectWithValue(err.response?.data || { message: ["Помилка видалення"] });
    }
  }
);

export const refreshProject = createAsyncThunk(
  "projects/refresh",
  async (id: string, { rejectWithValue }) => {
    try {
      const res = await api.api.projectsControllerRefresh(id);
      return res.data?.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data || { message: ["Помилка оновлення"] });
    }
  }
);

const projectsSlice = createSlice({
  name: "projects",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // fetchProjects
    builder.addCase(fetchProjects.pending, (s) => {
      s.loading = true;
      s.error = null;
    });
    builder.addCase(fetchProjects.fulfilled, (s, a) => {
      s.loading = false;
      s.items = a.payload;
    });
    builder.addCase(fetchProjects.rejected, (s, a) => {
      s.loading = false;
      s.error = formatError(a.payload, "Помилка завантаження");
    });

    // addProject
    builder.addCase(addProject.pending, (s) => {
      s.error = null;
    });
    builder.addCase(addProject.fulfilled, (s, a) => {
      if (a.payload) s.items.push(a.payload);
    });
    builder.addCase(addProject.rejected, (s, a) => {
      s.error = formatError(a.payload, "Помилка додавання");
    });

    // deleteProject
    builder.addCase(deleteProject.fulfilled, (s, a) => {
      s.items = s.items.filter((p) => p.id !== a.payload);
    });
    builder.addCase(deleteProject.rejected, (s, a) => {
      s.error = formatError(a.payload, "Помилка видалення");
    });

    // refreshProject
    builder.addCase(refreshProject.fulfilled, (s, a) => {
      const idx = s.items.findIndex((p) => p.id === a.payload?.id);
      if (idx !== -1) s.items[idx] = { ...s.items[idx], ...a.payload };
    });
    builder.addCase(refreshProject.rejected, (s, a) => {
      s.error = formatError(a.payload, "Помилка оновлення");
    });
  },
});

export const { clearError } = projectsSlice.actions;
export default projectsSlice.reducer;
