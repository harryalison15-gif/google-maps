// Maps.jsx
// React Leaflet Map with Location Search
// ----------------------------------------
// React Leaflet is a wrapper around Leaflet.js (a popular open-source map library)
// It lets us use Leaflet maps as React components with hooks and props

import { useState, useRef } from "react";

// MapContainer  → The root component that initializes the Leaflet map
// TileLayer     → Renders the actual map tiles (images) from a tile server (OpenStreetMap here)
// Marker        → A pin/icon placed on the map at a specific lat/lng
// Popup         → A tooltip/balloon that appears when you click a Marker
// useMap        → A hook to access the raw Leaflet map instance inside child components
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";

// Leaflet requires its own CSS to render properly (controls, popups, markers, etc.)
// Without this import, the map will look broken/unstyled
import "leaflet/dist/leaflet.css";

// Leaflet has a known bug in bundlers like Vite/Webpack where default marker icons break
// because the image paths get lost during the build process.
// Fix: Manually tell Leaflet where to find the marker images from the CDN
import L from "leaflet";
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// ─────────────────────────────────────────────
// FlyToLocation Component
// ─────────────────────────────────────────────
// This is a CHILD component that lives INSIDE <MapContainer>.
// Why do we need it? Because useMap() only works inside MapContainer's context.
// We can't call useMap() directly in the Maps component since Maps renders MapContainer.
// So we create this helper component to "fly" the map to a new location smoothly.
function FlyToLocation({ position }) {
  // useMap() gives us direct access to the underlying Leaflet map instance
  // We use it to call map.flyTo() which animates the map camera to a new location
  const map = useMap();

  if (position) {
    // flyTo(latLng, zoom) → animates smoothly to the given coordinates
    // zoom level 13 is a good city-level zoom (1=world, 18=street level)
    map.flyTo(position, 13);
  }

  // This component doesn't render any visible HTML — it's purely for side effects
  return null;
}

// ─────────────────────────────────────────────
// Main Maps Component
// ─────────────────────────────────────────────
export default function Maps() {
  // State to store the searched location's coordinates [latitude, longitude]
  // null means no search has been done yet
  const [markerPosition, setMarkerPosition] = useState(null);

  // State to store the display name of the found location (e.g. "Multan, Punjab, Pakistan")
  const [locationName, setLocationName] = useState("");

  // State for the text the user types in the search box
  const [searchQuery, setSearchQuery] = useState("");

  // State to show loading feedback while the API call is in progress
  const [loading, setLoading] = useState(false);

  // State to show error messages (e.g. "Location not found")
  const [error, setError] = useState("");

  // useRef stores a mutable value that doesn't cause re-renders when changed
  // Here we use it to hold a reference to the search <input> element
  // so we can call inputRef.current.focus() programmatically if needed
  const inputRef = useRef(null);

  // ─────────────────────────────────────────────
  // handleSearch Function
  // Called when user clicks the Search button or presses Enter
  // ─────────────────────────────────────────────
  const handleSearch = async () => {
    // Trim whitespace and check if the query is empty
    const query = searchQuery.trim();
    if (!query) {
      setError("Please enter a city or country name.");
      return;
    }

    setLoading(true); // Show loading state
    setError("");     // Clear any previous errors

    try {
      // Nominatim is OpenStreetMap's FREE geocoding API
      // Geocoding = converting a place name (string) → coordinates (lat/lng)
      // We pass the search query and ask for JSON format
      // `limit=1` means only return the best match
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
          query
        )}&format=json&limit=1`
      );
 
      // Parse the JSON response body
      const data = await response.json();
      console.log(data)
      if (data.length === 0) {
        // Nominatim returned no results for this query
        setError(`Location "${query}" not found. Try a different name.`);
        setMarkerPosition(null);
      } else {
        // data[0] is the best match result
        // Nominatim returns lat/lon as strings, so we convert them to floats
        const { lat, lon, display_name } = data[0];
        const position = [parseFloat(lat), parseFloat(lon)];

        // Update state → triggers re-render → FlyToLocation flies the map there
        setMarkerPosition(position);
        setLocationName(display_name);
      }
    } catch (err) {
      // Network error or fetch failed
      setError("Failed to fetch location. Check your internet connection.");
    } finally {
      // Always stop loading spinner whether success or failure
      setLoading(false);
    }
  };

  // Allow pressing Enter key in the input to trigger search
  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleSearch();
  };

  return (
    <div style={styles.container}>
      {/* ── Page Title ── */}
      <h1 style={styles.title}>🗺️ Location Search Map</h1>
      <p style={styles.subtitle}>Search any city or country in the world</p>

      {/* ── Search Bar ── */}
      <div style={styles.searchBar}>
        <input
          ref={inputRef}           // Attach the ref so we can access this DOM element
          type="text"
          placeholder="Search city or country... (e.g. Multan, Japan, Paris)"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)} // Controlled input
          onKeyDown={handleKeyDown}
          style={styles.input}
        />
        <button
          onClick={handleSearch}
          disabled={loading}         // Disable button while fetching
          style={styles.button}
        >
          {loading ? "Searching..." : "Search"}
        </button>
      </div>

      {/* ── Error Message (only shown when error state is non-empty) ── */}
      {error && <p style={styles.error}>{error}</p>}

      {/* ── Location Name Result ── */}
      {locationName && !error && (
        <p style={styles.result}>📍 {locationName}</p>
      )}

      {/* ── Map Container ──
          MapContainer is the root Leaflet component.
          - center: Initial map center [lat, lng] → Multan by default
          - zoom: Initial zoom level (13 = city view)
          - style: Must give the map a fixed height, otherwise it won't render!
          - scrollWheelZoom: allows zooming with mouse scroll wheel
      */}
      <MapContainer
        center={[30.1575, 71.5249]} // Default center = Multan, Pakistan
        zoom={6}                     // Start zoomed out a bit to see Pakistan
        scrollWheelZoom={true}
        style={styles.map}
      >
        {/* TileLayer loads the actual map imagery.
            We're using OpenStreetMap tiles — free and open source.
            {z}/{x}/{y} are tile coordinates Leaflet fills in automatically.
            attribution is legally required when using OSM tiles. */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* FlyToLocation only renders (and flies) when markerPosition is set.
            It lives inside MapContainer so it can use useMap() */}
        {markerPosition && <FlyToLocation position={markerPosition} />}

        {/* Marker shows a pin at the searched location.
            It only renders when we have coordinates from a successful search. */}
        {markerPosition && (
          <Marker position={markerPosition}>
            {/* Popup shows a label when the marker is clicked */}
            <Popup>
              <strong>📍 {locationName.split(",")[0]}</strong>
              <br />
              <small>{locationName}</small>
            </Popup>
          </Marker>
        )}
      </MapContainer>

      {/* ── Hint text below the map ── */}
      <p style={styles.hint}>
        💡 Try searching: <em>Multan</em>, <em>Karachi</em>, <em>Japan</em>, <em>London</em>, <em>New York</em>
      </p>
    </div>
  );
}

// ─────────────────────────────────────────────
// Inline Styles
// Using a plain JS object for styles keeps everything in one file
// In a real project you'd use CSS modules or Tailwind
// ─────────────────────────────────────────────
const styles = {
  container: {
    fontFamily: "'Segoe UI', sans-serif",
    maxWidth: "900px",
    margin: "0 auto",
    padding: "20px",
    backgroundColor: "#f0f4f8",
    minHeight: "100vh",
  },
  title: {
    textAlign: "center",
    fontSize: "2rem",
    color: "#1a202c",
    marginBottom: "4px",
  },
  subtitle: {
    textAlign: "center",
    color: "#718096",
    marginBottom: "20px",
  },
  searchBar: {
    display: "flex",
    gap: "10px",
    marginBottom: "10px",
  },
  input: {
    flex: 1,                   // Takes up remaining space
    padding: "12px 16px",
    fontSize: "16px",
    border: "2px solid #cbd5e0",
    borderRadius: "8px",
    outline: "none",
  },
  button: {
    padding: "12px 24px",
    fontSize: "16px",
    backgroundColor: "#3182ce",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "bold",
  },
  error: {
    color: "#e53e3e",
    backgroundColor: "#fff5f5",
    padding: "10px",
    borderRadius: "6px",
    border: "1px solid #feb2b2",
  },
  result: {
    color: "#276749",
    backgroundColor: "#f0fff4",
    padding: "10px",
    borderRadius: "6px",
    border: "1px solid #9ae6b4",
    marginBottom: "10px",
    fontSize: "14px",
  },
  map: {
    height: "500px",           // ← REQUIRED: map won't show without a fixed height
    width: "100%",
    borderRadius: "12px",
    border: "2px solid #cbd5e0",
    boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
  },
  hint: {
    textAlign: "center",
    color: "#718096",
    marginTop: "12px",
    fontSize: "14px",
  },
};