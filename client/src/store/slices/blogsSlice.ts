import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import { API_BASE } from '../../config/api';
import type { BlogPost } from '../../types/travel';

interface BlogsState {
  items: BlogPost[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: BlogsState = {
  items: [],
  status: 'idle',
  error: null,
};

export const fetchBlogs = createAsyncThunk<BlogPost[]>(
  'blogs/fetchBlogs',
  async (_, { rejectWithValue }) => {
    try {
      const res = await fetch(`${API_BASE}/blogs?status=Published&_t=${Date.now()}`, {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          Pragma: 'no-cache',
        },
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          return data;
        }
      }
      return [];
    } catch {
      return rejectWithValue('Backend API unreachable for blogs');
    }
  }
);

export const blogsSlice = createSlice({
  name: 'blogs',
  initialState,
  reducers: {
    setBlogs: (state, action: PayloadAction<BlogPost[]>) => {
      state.items = action.payload;
    },
    upsertBlogInStore: (state, action: PayloadAction<BlogPost>) => {
      const idx = state.items.findIndex((b) => b.id === action.payload.id);
      if (action.payload.status !== 'Published') {
        if (idx !== -1) state.items.splice(idx, 1);
        return;
      }
      if (idx !== -1) {
        state.items[idx] = action.payload;
      } else {
        state.items.unshift(action.payload);
      }
    },
    removeBlogFromStore: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((b) => b.id !== action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBlogs.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchBlogs.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchBlogs.rejected, (state, action) => {
        state.status = 'failed';
        state.error = (action.payload as string) || 'Failed to fetch blogs';
      });
  },
});

export const { setBlogs, upsertBlogInStore, removeBlogFromStore } = blogsSlice.actions;
export default blogsSlice.reducer;
