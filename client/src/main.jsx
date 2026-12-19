import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
// Inter, one variable file for every weight; only the Latin part is downloaded for English text.
import "@fontsource-variable/inter/wght.css";
import "./index.css";
import App from "@/app/App";
import { store } from "@/app/store";
import ErrorBoundary from "@/components/common/ErrorBoundary";
import { Toaster } from "@/components/ui/toaster";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <ErrorBoundary>
          <App />
        </ErrorBoundary>
        <Toaster />
      </BrowserRouter>
    </Provider>
  </StrictMode>
);
