import { useState } from "react"

const SearchPanel = ({ branches, setFiltered }) => {

  const [search, setSearch] = useState("")
  const [province, setProvince] = useState("All")

  const handleSearch = () => {

    let filtered = branches

    if (province !== "All") {
      filtered = filtered.filter(b => b.province === province)
    }

    if (search) {
      filtered = filtered.filter(b =>
        b.city.toLowerCase().includes(search.toLowerCase())
      )
    }

    setFiltered(filtered)
  }

  return (
    <div className="search-panel">

      <input
        placeholder="Search city..."
        onChange={e => setSearch(e.target.value)}
      />

      <select onChange={e => setProvince(e.target.value)}>

        <option>All</option>
        <option>Punjab</option>
        <option>Sindh</option>

      </select>

      <button onClick={handleSearch}>
        Search
      </button>

    </div>
  )
}

export default SearchPanel