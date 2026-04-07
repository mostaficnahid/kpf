import { createRoot } from "react-dom/client";
import { setAuthTokenGetter, setBaseUrl } from "@workspace/api-client-react";
import App from "./App";
import "./index.css";

// In development: VITE_API_BASE_URL points to the local API server (http://localhost:8080).
// In production (Vercel): not set → empty string → relative paths → same domain.
setBaseUrl(import.meta.env.VITE_API_BASE_URL ?? "");

setAuthTokenGetter(() => localStorage.getItem("komekini_token"));

createRoot(document.getElementById("root")!).render(<App />);
