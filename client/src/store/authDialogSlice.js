import { createSlice } from "@reduxjs/toolkit";

const authDialogSlice = createSlice({
  name: "authDialog",
  initialState: { isOpen: false, mode: "login" },
  reducers: {
    openAuthDialog: (state, { payload = "login" }) => ({ isOpen: true, mode: payload }),
    setAuthMode: (state, { payload }) => {
      state.mode = payload;
    },
    closeAuthDialog: (state) => {
      state.isOpen = false;
    },
  },
});

export const { openAuthDialog, setAuthMode, closeAuthDialog } = authDialogSlice.actions;
export default authDialogSlice.reducer;
