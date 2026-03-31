import { useEffect, useState } from 'react'

const SearchFilter = ({ onSearch, onFilter, placeholder = 'Search...', filterOptions = [] }) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [activeFilters, setActiveFilters] = useState({})

  useEffect(() => {
    const timer = setTimeout(() => onSearch(searchTerm), 200)
    return () => clearTimeout(timer)
  }, [onSearch, searchTerm])

  const handleFilterChange = (key, value) => {
    const next = { ...activeFilters, [key]: value }
    if (!value) delete next[key]
    setActiveFilters(next)
    onFilter(next)
  }

  const clearAll = () => {
    setSearchTerm('')
    setActiveFilters({})
    onSearch('')
    onFilter({})
  }

  return (
    <div className="search-filter-container">
      <input
        type="text"
        className="search-input"
        placeholder={placeholder}
        value={searchTerm}
        onChange={(event) => setSearchTerm(event.target.value)}
      />
      <div className="filter-row">
        {filterOptions.map((filter) => (
          <div key={filter.key} className="filter-group">
            <label htmlFor={filter.key}>{filter.label}</label>
            <select
              id={filter.key}
              value={activeFilters[filter.key] || ''}
              onChange={(event) => handleFilterChange(filter.key, event.target.value)}
            >
              <option value="">All</option>
              {filter.options.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
        ))}
        {(searchTerm || Object.keys(activeFilters).length) ? (
          <button type="button" className="clear-filters-btn" onClick={clearAll}>Clear</button>
        ) : null}
      </div>
    </div>
  )
}

export default SearchFilter
