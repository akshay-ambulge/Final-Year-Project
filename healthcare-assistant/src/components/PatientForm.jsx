function PatientForm({ patient, setPatient }) {
  const handleChange = (e) => {
    setPatient({ ...patient, [e.target.name]: e.target.value })
  }

  return (
    <section className="card">
      <h2>1. Patient Details</h2>

      <div className="row">
        <div className="field">
          <label>Patient Name</label>
          <input
            type="text"
            name="name"
            value={patient.name}
            onChange={handleChange}
          />
        </div>

        <div className="field">
          <label>Age</label>
          <input
            type="number"
            name="age"
            value={patient.age}
            onChange={handleChange}
          />
        </div>

        <div className="field">
          <label>Sex</label>
          <select name="sex" value={patient.sex} onChange={handleChange}>
            <option value="">Select</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </div>
      </div>

      <div className="field">
        <label>Basic Medical Information</label>
        <textarea
          name="notes"
          rows="3"
          value={patient.notes}
          onChange={handleChange}
        />
      </div>
    </section>
  )
}

export default PatientForm