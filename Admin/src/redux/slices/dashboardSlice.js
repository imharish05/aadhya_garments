import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchStats = createAsyncThunk('dashboard/stats', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/orders/stats');
    return { stats: res.data.stats, revenueChart: res.data.revenueChart || [] };
  }
  catch (err) { return rejectWithValue(err.response?.data?.message); }
});

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState: {
    stats: { totalOrders: 0, todayOrders: 0, monthOrders: 0, totalCustomers: 0, pendingOrders: 0, deliveredOrders: 0, totalRevenue: 0 },
    revenueChart: [],
    loading: false, error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchStats.pending, (state) => { state.loading = true; })
      .addCase(fetchStats.fulfilled, (state, action) => {
        state.loading = false;
        state.stats = action.payload.stats;
        state.revenueChart = action.payload.revenueChart;
      })
      .addCase(fetchStats.rejected, (state, action) => { state.loading = false; state.error = action.payload; });
  },
});
export default dashboardSlice.reducer;
