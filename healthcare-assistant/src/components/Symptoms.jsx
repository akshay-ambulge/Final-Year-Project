function Symptoms({ symptoms, setSymptoms }) {
  return (
    <section className="card">
      <h2>2. Current Symptoms</h2>
      <div className="field">
        <label>Symptoms and complaints</label>
        <textarea
          rows="4"
          placeholder="e.g. fever for 3 days, dry cough, body ache"
          value={symptoms}
          onChange={(e) => setSymptoms(e.target.value)}
        />
      </div>
    </section>
  )
}

export default Symptoms