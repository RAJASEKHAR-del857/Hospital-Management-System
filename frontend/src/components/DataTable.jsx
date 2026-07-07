// columns: [{ key, label, render? }]  rows: array of objects
// render(row) is optional per-column custom cell renderer
export const DataTable = ({ columns, rows, emptyMessage = 'No records found.' }) => (
  <table className="data-table">
    <thead>
      <tr>
        {columns.map((col) => (
          <th key={col.key}>{col.label}</th>
        ))}
      </tr>
    </thead>
    <tbody>
      {rows.map((row, i) => (
        <tr key={row.id ?? i}>
          {columns.map((col) => (
            <td key={col.key}>{col.render ? col.render(row) : row[col.key]}</td>
          ))}
        </tr>
      ))}
      {rows.length === 0 && (
        <tr>
          <td colSpan={columns.length} className="empty-state">{emptyMessage}</td>
        </tr>
      )}
    </tbody>
  </table>
);
