import { getVolumeCoreStatus } from "@voxice/volume-core";
import "./styles.css";

const root = document.getElementById("app");

if (root) {
  const coreStatus = getVolumeCoreStatus();

  const heading = document.createElement("h1");
  heading.textContent = "Voxice — Squelette";

  const description = document.createElement("p");
  description.textContent =
    "Fenêtre vierge de fondation technique (M0-1) — aucune fonctionnalité produit à ce stade.";

  const coreBadge = document.createElement("p");
  coreBadge.className = "skeleton-meta";
  coreBadge.textContent = `Cœur volume : ${coreStatus.name} (${coreStatus.environment})`;

  root.replaceChildren(heading, description, coreBadge);
}
