import { configureStore } from "@reduxjs/toolkit";
import { productsApi } from "./products-api";

// A factory creates a separate store for each mounted app/provider.
export const makeStore = () => configureStore({
  reducer: { [productsApi.reducerPath]: productsApi.reducer },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(productsApi.middleware),
});

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
