const StatsCards = ({ branches }) => {

  const provinces = [...new Set(branches.map(b => b.province))]
  const cities = [...new Set(branches.map(b => b.city))]

  return (
    <div className="stats">

      <div>Branches: {branches.length}</div>

      <div>Cities: {cities.length}</div>

      <div>Provinces: {provinces.length}</div>

    </div>
  )
}

export default StatsCards