import { getSummaryRows } from '../report'

function PatientSummary({ patient, symptoms, history, files, result }) {
  const rows = getSummaryRows({ patient, symptoms, history, files, result })

  return (
    <table className="summary-table">
      <tbody>
        {rows.map((row) => (
          <tr key={row.label}>
            <th>{row.label}</th>
            <td>{row.value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default PatientSummary