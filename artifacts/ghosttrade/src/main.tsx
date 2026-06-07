import { createRoot } from "react-dom/client";
import { setBaseUrl } from "@workspace/api-client-react";
import App from "./App";
import "./index.css";

const apiBase = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/+$/, "") ?? "";

setBaseUrl(apiBase || null);

if (apiBase) {
  const _originalFetch = window.fetch.bind(window);
  window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
    if (typeof input === "string" && input.startsWith("/api/")) {
      return _originalFetch(apiBase + input, init);
    }
    return _originalFetch(input, init);
  };
}

createRoot(document.getElementById("root")!).render(<App />);
