import { configureStore } from "@reduxjs/toolkit";
import { api } from "@/services/api";
import guest from "@/store/guestSlice";
import authDialog from "@/store/authDialogSlice";

export const store = configureStore({
  reducer: { [api.reducerPath]: api.reducer, guest, authDialog },
  // The catalogue cache is large and never mutated; these development checks only slow it down.
  middleware: (getDefault) => getDefault({ serializableCheck: false, immutableCheck: false }).concat(api.middleware),
});
