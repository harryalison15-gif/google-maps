import { useState } from "react"
import MapView from "./components/map/MapView"
import SearchPanel from "./components/search/SearchPanel"
import BranchList from "./components/branches/BranchList"
import StatsCards from "./components/stats/StatsCards"
import { branches } from "./data/branches"
import "leaflet/dist/leaflet.css"
import Maps from "./components/Map"
function App() {

  const [filteredBranches, setFilteredBranches] = useState(branches)

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>TCS Branch Finder</h1>
        <StatsCards branches={branches} />
      </header>

      <Maps />
    </div >
  )
}

export default App