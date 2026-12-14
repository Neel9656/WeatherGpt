import { useEffect, useRef, useState } from 'react'
import { searchLocations } from '../services/api'

export default function LocationSearch({ onSelect, geoError = '' }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [error, setError] = useState('')
  const [searching, setSearching] = useState(false)
  const requestIdRef = useRef(0)

  async function runLocationSearch(searchQuery) {
    const requestId = ++requestIdRef.current
    setSearching(true)
    setError('')
    try {
      const nextResults = await searchLocations(searchQuery)
      if (requestId === requestIdRef.current) setResults(nextResults)
      return nextResults
    } catch (searchError) {
      if (requestId === requestIdRef.current) {
        setError(searchError.message)
        setResults([])
      }
      return []
    } finally {
      if (requestId === requestIdRef.current) setSearching(false)
    }
  }

  useEffect(() => {
    if (query.trim().length < 2) {
      ++requestIdRef.current
      setSearching(false)
      setError('')
      setResults([])
      return undefined
    }
    const timer = setTimeout(async () => {
      await runLocationSearch(query.trim())
    }, 350)
    return () => clearTimeout(timer)
  }, [query])

  async function handleSubmit(event) {
    event.preventDefault()
    const searchQuery = query.trim()
    if (searchQuery.length < 2) {
      setError('Enter at least 2 characters.')
      return
    }
    const nextResults = await runLocationSearch(searchQuery)
    if (nextResults[0]) onSelect(nextResults[0])
  }

  return (
    <div className="search-wrap">
      <label htmlFor="location-search">Search a location</label>
      <form className="search-input-row" onSubmit={handleSubmit}>
        <span className="search-icon" aria-hidden="true">⌕</span>
        <input id="location-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="City or place" />
        <button type="submit" className="search-button" aria-label="Select first location" disabled={searching}>
          {searching ? 'Searching...' : 'Search'}
        </button>
      </form>
      {(error || geoError) && <p className="field-error">{error || geoError}</p>}
      {results.length > 0 && (
        <div className="location-results">
          {results.map((result) => (
            <button type="button" key={`${result.id}-${result.latitude}`} onClick={() => { onSelect(result); setResults([]); setQuery(result.name) }}>
              <strong>{result.name}</strong><span>{[result.admin1, result.country].filter(Boolean).join(', ')}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}