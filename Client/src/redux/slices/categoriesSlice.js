import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchCategories = createAsyncThunk('categories/fetchTree', async (_, { rejectWithValue }) => {
  try {
    // '/categories/tree' returns every category WITH its subcategories
    try {
      const tree = await api.get('/categories/tree');
      if (tree.data?.categories?.length) return tree.data.categories;
    } catch {}
    const res = await api.get('/categories');
    return res.data.categories || [];
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch categories');
  }
});

const categoriesSlice = createSlice({
  name: 'categories',
  initialState: { items: [], loading: false, loaded: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategories.pending, (state) => { state.loading = true; })
      .addCase(fetchCategories.fulfilled, (state, action) => { state.loading = false; state.loaded = true; state.items = action.payload; })
      .addCase(fetchCategories.rejected, (state, action) => { state.loading = false; state.loaded = true; state.error = action.payload; });
  },
});
export default categoriesSlice.reducer;