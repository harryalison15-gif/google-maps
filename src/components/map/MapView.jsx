import { MapContainer, TileLayer } from "react-leaflet"
import BranchMarkers from "./BranchMarkers"
import UserLocation from "./UserLocation"
import { branches } from "../../data/branches"

const MapView = ({ filteredBranches }) => {

  const center = [30.3753, 69.3451]

  return (
    <MapContainer
      center={center}
      zoom={6}
      style={{ height: "100%", width: "100%" }}
      className="leaflet-container"
    >
      <TileLayer
        attribution="© OpenStreetMap"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <BranchMarkers branches={filteredBranches} />

      <UserLocation />

    </MapContainer>
  )
}

export default MapView