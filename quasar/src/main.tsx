import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/inter";
import "@fontsource/barlow-semi-condensed/500.css";
import "@fontsource/barlow-semi-condensed/600.css";
import "@fontsource-variable/jetbrains-mono";
import "./styles/app.css";
import { App } from "./app/App";

// Keep the last UI errors for Copy diagnostics (and end-to-end tests).
const errors: string[] = [];
(window as unknown as { __errors: string[] }).__errors = errors;
const keep = (msg: string) => {
  errors.push(`${new Date().toISOString().slice(11, 19)} ${msg}`.slice(0, 400));
  errors.splice(0, Math.max(0, errors.length - 30));
};
window.addEventListener("error", (e) => keep(`error: ${e.message} @ ${e.filename}:${e.lineno}`));
window.addEventListener("unhandledrejection", (e) => keep(`unhandled: ${String((e.reason as Error)?.stack ?? e.reason)}`));

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
