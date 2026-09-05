import { useState } from 'react'

import * as api from '../api'

const TYPE_LABELS = {
  health: 'Medical center',
  vet_center: 'Vet Center',
}

function Facilities() {
  const [zip, setZip] = useState('')
  const [type, setType] = useState('')

  const [results, setResults] = useState([])
  const [isSample, setIsSample] = useState(false)
  const [searched, setSearched] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSearch(event) {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const data = await api.searchFacilities(zip, type)
      setResults(data.results)
      setIsSample(data.sample)
      setSearched(true)
    } catch (err) {
      setError(err.message)
    }

    setLoading(false)
  }

  return (
    <div className="page">
      <h1>VA Facility Locator</h1>

      <p style={{ color: '#6b6b64', fontSize: '14px', marginTop: '-12px' }}>
        Search for VA medical centers and Vet Centers near you.
      </p>

      <div className="card">
        <form onSubmit={handleSearch} className="inline-form">
          <label>
            ZIP code
            <input
              value={zip}
              onChange={(event) => setZip(event.target.value)}
              placeholder="62701"
            />
          </label>

          <label>
            Type
            <select value={type} onChange={(event) => setType(event.target.value)}>
              <option value="">All types</option>
              <option value="health">Medical center</option>
              <option value="vet_center">Vet Center</option>
            </select>
          </label>

          <button type="submit" disabled={loading}>
            {loading ? 'Searching...' : 'Search'}
          </button>
        </form>
      </div>

      {error ? <p className="error">{error}</p> : null}

      {isSample ? (
        <p className="notice">
          Showing sample data - set VITE_VA_API_KEY in frontend/.env for real results.
        </p>
      ) : null}

      {loading ? <p className="loading">Searching...</p> : null}

      {searched && !loading && results.length === 0 ? (
        <div className="empty">No facilities found for that search.</div>
      ) : null}

      <ul className="facility-list">
        {results.map((facility) => (
          <li key={facility.id}>
            {TYPE_LABELS[facility.type] ? (
              <span className="facility-type">{TYPE_LABELS[facility.type]}</span>
            ) : null}
            <div className="facility-name">{facility.name}</div>
            <div className="facility-address">{facility.address}</div>
            {facility.phone ? <div className="facility-phone">{facility.phone}</div> : null}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default Facilities
