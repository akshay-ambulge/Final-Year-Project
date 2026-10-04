function MedicalHistory({ history, setHistory }) {
  const handleChange = (e) => {
    setHistory({ ...history, [e.target.name]: e.target.value })
  }

  return (
    <section className="card">
      <h2>3. Medical History</h2>

      <div className="field">
        <label>Previous diseases</label>
        <textarea
          name="diseases"
          rows="2"
          placeholder="e.g. Type 2 diabetes, hypertension"
          value={history.diseases}
          onChange={handleChange}
        />
      </div>

      <div className="row">
        <div className="field">
          <label>Allergies</label>
          <textarea
            name="allergies"
            rows="2"
            value={history.allergies}
            onChange={handleChange}
          />
        </div>

        <div className="field">
          <label>Current medications</label>
          <textarea
            name="medications"
            rows="2"
            value={history.medications}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="field">
        <label>Other relevant history</label>
        <textarea
          name="other"
          rows="2"
          value={history.other}
          onChange={handleChange}
        />
      </div>
    </section>
  )
}

export default MedicalHistory