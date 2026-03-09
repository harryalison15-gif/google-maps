const BranchList = ({ branches }) => {

  return (
    <div className="branch-list">

      {branches.map(branch => (

        <div key={branch.id} className="branch-card">

          <h4>{branch.name}</h4>

          <p>{branch.city}</p>

          <p>{branch.phone}</p>

        </div>

      ))}

    </div>
  )
}

export default BranchList