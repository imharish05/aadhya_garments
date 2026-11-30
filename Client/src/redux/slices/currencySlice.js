import { createSlice } from '@reduxjs/toolkit';

// Clear legacy currency from localStorage to ensure strictly Indian Rupees (INR)
if (typeof window !== 'undefined') {
  try {
    localStorage.setItem('bb_currency', 'INR');
  } catch {}
}

const currencySlice = createSlice({
  name: 'currency',
  initialState: {
    code: 'INR',
    rate: 1,
  },
  reducers: {
    setCurrency: (state) => {
      state.code = 'INR';
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem('bb_currency', 'INR');
        } catch {}
      }
    },
    setRate: (state, action) => {
      state.rate = action.payload;
    }
  },
});

export const { setCurrency, setRate } = currencySlice.actions;
export default currencySlice.reducer;
