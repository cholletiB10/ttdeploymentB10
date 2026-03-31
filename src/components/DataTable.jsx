import { useMemo, useState } from 'react'

const getValue = (item, key) => key.split('.').reduce((current, part) => current?.[part], item) ?? ''

const DataTable = ({ data, columns, onDelete, itemsPerPage = 8 }) => {
  const [page, setPage] = useState(1)
  const [sort, setSort] = useState({ key: '', direction: 'asc' })

  const sorted = useMemo(() => {
    if (!sort.key) return data
    return [...data].sort((a, b) => {
      const left = getValue(a, sort.key)
      const right = getValue(b, sort.key)
      if (left < right) return sort.direction === 'asc' ? -1 : 1
      if (left > right) return sort.direction === 'asc' ? 1 : -1
      return 0
    })
  }, [data, sort])

  const pages = Math.max(1, Math.ceil(sorted.length / itemsPerPage))
  const safePage = Math.min(page, pages)
  const rows = sorted.slice((safePage - 1) * itemsPerPage, safePage * itemsPerPage)

  const toggleSort = (key) => {
    setSort((current) => ({
      key,
      direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc'
    }))
  }

  return (
    <div className="data-table-container">
      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column.key} className="sortable" onClick={() => toggleSort(column.key)}>
                  {column.label}{sort.key === column.key ? (sort.direction === 'asc' ? ' ^' : ' v') : ''}
                </th>
              ))}
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {!rows.length ? (
              <tr><td className="no-data" colSpan={columns.length + 1}>No matching records found.</td></tr>
            ) : rows.map((item) => (
              <tr key={item.id}>
                {columns.map((column) => {
                  const value = getValue(item, column.key)
                  let content = value || 'N/A'
                  if (column.type === 'currency') content = `${'\u20B9'}${Number(value || 0).toLocaleString('en-IN')}`
                  if (column.type === 'date') content = value ? new Date(value).toLocaleDateString('en-IN') : 'N/A'
                  if (column.render) content = column.render(value, item)
                  return <td key={column.key}>{content}</td>
                })}
                <td className="actions-cell">
                  <button type="button" className="delete-btn" onClick={() => onDelete(item.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pages > 1 ? (
        <div className="pagination">
          <button type="button" className="pagination-btn" disabled={safePage === 1} onClick={() => setPage((current) => Math.max(1, current - 1))}>Previous</button>
          <span className="pagination-info">Page {safePage} of {pages}</span>
          <button type="button" className="pagination-btn" disabled={safePage === pages} onClick={() => setPage((current) => Math.min(pages, current + 1))}>Next</button>
        </div>
      ) : null}
    </div>
  )
}

export default DataTable
