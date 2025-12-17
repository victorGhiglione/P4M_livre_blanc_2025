import L from "leaflet";
import "leaflet/dist/leaflet.css"; // Assure-toi que le CSS est importé si tu utilises un bundler comme Vite

// --- INTERFACES (Définition de la structure de ton JSON) ---

interface UsageEntry {
  etat: number;
  date_debut: string;
  date_fin: string;
}

interface ParkingSpot {
  name: string;
  address: string;
  // Dans ton JSON, les coordonnées sont des chaînes de caractères ["lat", "lng"]
  coordinates: [string, string];
  usage_history: UsageEntry[];
}

interface RgbColor {
  r: number;
  g: number;
  b: number;
}

// --- CONFIGURATION ---
const ETAT_OCCUPE = 1;
const COULEUR_PEU_FREQ: RgbColor = { r: 0, g: 255, b: 0 }; // Vert
const COULEUR_TRES_FREQ: RgbColor = { r: 255, g: 0, b: 0 }; // Rouge

// --- INITIALISATION CARTE ---
// On force le typage de l'élément HTML pour rassurer TypeScript
const mapContainer = document.getElementById("map");
if (!mapContainer) throw new Error("L'élément #map est introuvable");

const map = L.map(mapContainer).setView([43.635, 5.09], 13); // Salon de Provence

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: "&copy; OpenStreetMap contributors",
}).addTo(map);

const markersLayer = L.layerGroup().addTo(map);

// --- FONCTIONS ---

async function loadAndDisplayData(): Promise<void> {
  try {
    const response = await fetch("/dataP4M.json");
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

    // On dit à TS que le résultat est un tableau de ParkingSpot
    const data: ParkingSpot[] = await response.json();

    const dateInput = document.getElementById("startDate") as HTMLInputElement;
    if (!dateInput) return;

    const sinceDate = new Date(dateInput.value);

    displayMarkers(data, sinceDate);
  } catch (error) {
    console.error("Erreur chargement JSON:", error);
    alert("Impossible de charger dataP4M.json.");
  }
}

function displayMarkers(parkingData: ParkingSpot[], sinceDate: Date): void {
  markersLayer.clearLayers();

  const minOccupancyRate = parkingData.reduce((minRate, spot) => {
    const rate = calculateOccupancyRate(spot.usage_history, sinceDate);
    return Math.min(minRate, rate);
  }, Infinity);

  const maxOccupancyRate = parkingData.reduce((maxRate, spot) => {
    const rate = calculateOccupancyRate(spot.usage_history, sinceDate);
    return Math.max(maxRate, rate);
  }, -Infinity);

  parkingData.forEach((spot) => {
    // 1. Calcul
    const occupancyRate = calculateOccupancyRate(spot.usage_history, sinceDate);

    // 2. Couleur
    const color = getGradientColor(
      occupancyRate,
      minOccupancyRate,
      maxOccupancyRate
    );

    // 3. Conversion des coordonnées (String -> Number) car le JSON a des guillemets
    const lat = parseFloat(spot.coordinates[0]);
    const lng = parseFloat(spot.coordinates[1]);

    if (isNaN(lat) || isNaN(lng)) return; // Sécurité si coordonnées invalides

    const circle = L.circleMarker([lat, lng], {
      radius: 10,
      fillColor: color,
      color: "#000",
      weight: 1,
      opacity: 1,
      fillOpacity: 0.8,
    });

    const percent = (occupancyRate * 100).toFixed(1);
    circle.bindPopup(`
      <div style="text-align:center">
        <b>${spot.name}</b><br>
        <span style="font-size:0.9em">${spot.address}</span>
        <hr style="margin: 5px 0;">
        Taux d'occupation : <b style="font-size:1.1em">${percent}%</b><br>
        <span style="font-size:0.8em; color:gray">Depuis le ${sinceDate.toLocaleDateString()}</span>
      </div>
    `);

    markersLayer.addLayer(circle);
  });
}

function calculateOccupancyRate(
  history: UsageEntry[],
  sinceDate: Date
): number {
  if (!history || history.length === 0) return 0;

  let totalOccupiedTime = 0;
  // Simulation date future pour l'exemple (2030).
  // Mettre `new Date()` pour un usage réel.
  const analysisEnd = new Date();
  const analysisStart = sinceDate.getTime();
  const analysisDuration = analysisEnd.getTime() - analysisStart;

  if (analysisDuration <= 0) return 0;

  history.forEach((entry) => {
    if (entry.etat !== ETAT_OCCUPE) return;

    const entryStart = new Date(entry.date_debut).getTime();
    const entryEnd = new Date(entry.date_fin).getTime();

    const effectiveStart = Math.max(entryStart, analysisStart);
    const effectiveEnd = Math.min(entryEnd, analysisEnd.getTime());

    if (effectiveEnd > effectiveStart) {
      totalOccupiedTime += effectiveEnd - effectiveStart;
    }
  });

  return totalOccupiedTime / analysisDuration;
}

function getGradientColor(ratio: number, min: number, max: number): string {
  const delta = max - min;
  if (delta === 0) {
    ratio = 0.5; // Si tous les taux sont identiques, on prend une couleur intermédiaire
  } else {
    ratio = (ratio - min) / delta;
  }

  ratio = Math.max(0, Math.min(1, ratio));

  const r = Math.round(
    COULEUR_PEU_FREQ.r + ratio * (COULEUR_TRES_FREQ.r - COULEUR_PEU_FREQ.r)
  );
  const g = Math.round(
    COULEUR_PEU_FREQ.g + ratio * (COULEUR_TRES_FREQ.g - COULEUR_PEU_FREQ.g)
  );
  const b = Math.round(
    COULEUR_PEU_FREQ.b + ratio * (COULEUR_TRES_FREQ.b - COULEUR_PEU_FREQ.b)
  );

  return `rgb(${r}, ${g}, ${b})`;
}

// Initialisation des écouteurs
const updateBtn = document.getElementById("updateBtn");
if (updateBtn) {
  updateBtn.addEventListener("click", () => loadAndDisplayData());
}

// Premier chargement
loadAndDisplayData();
