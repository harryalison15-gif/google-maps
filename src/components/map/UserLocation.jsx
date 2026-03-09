import { Marker, Popup, useMap } from "react-leaflet"
import { useEffect, useState } from "react"

const UserLocation = () => {

  const map = useMap()
  const [position, setPosition] = useState(null)

  useEffect(() => {

    map.locate().on("locationfound", e => {

      setPosition(e.latlng)
      map.flyTo(e.latlng, 12)

    })

  }, [])

  if (!position) return null

  return (
    <Marker position={position}>
      <Popup>You are here</Popup>
    </Marker>
  )
}

export default UserLocation