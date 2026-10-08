function LanguageSelect({ language, setLanguage }) {
  return (
    <section className="card">
      <div className="field" style={{ marginBottom: 0, maxWidth: 260 }}>
        <label>Report language</label>
        <select value={language} onChange={(e) => setLanguage(e.target.value)}>
          <option value="English">English</option>
          <option value="Hindi">Hindi (हिन्दी)</option>
          <option value="Marathi">Marathi (मराठी)</option>
        </select>
      </div>
    </section>
  )
}

export default LanguageSelect