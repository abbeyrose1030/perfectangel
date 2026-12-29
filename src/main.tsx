import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/nunito/400.css";
import "@fontsource/nunito/600.css";
import "@fontsource/nunito/700.css";
import "@fontsource/share-tech-mono/400.css";
import "./styles/global.css";
import App from "./App";
import { ThemeProvider } from "./theme/ThemeProvider";

const storedTheme = localStorage.getItem("perfect-angel-theme");
if (storedTheme === "scheme-2" || storedTheme === "scheme-3" || storedTheme === "scheme-1") {
  document.documentElement.dataset.theme = storedTheme;
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>,
);

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    void navigator.serviceWorker.register("/sw.js");
  });
}
