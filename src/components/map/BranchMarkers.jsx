import { Marker, Popup } from "react-leaflet"
import MarkerClusterGroup from "react-leaflet-cluster"

const BranchMarkers = ({ branches }) => {

  return (
    <MarkerClusterGroup>

      {branches.map(branch => (

        <Marker
          key={branch.id}
          position={[branch.lat, branch.lng]}
        >

          <Popup>

            <strong>{branch.name}</strong>
            <br />
            {branch.address}
            <br />
            📞 {branch.phone}

          </Popup>

        </Marker>

      ))}

    </MarkerClusterGroup>
  )
}

export default BranchMarkers