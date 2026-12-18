import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Nav } from "./pp/nav.jsx";
import "./tailwind.css";

const el = document.getElementById("wm-nav");
if (el) createRoot(el).render(
  <StrictMode>
    <Nav />
  </StrictMode>
);