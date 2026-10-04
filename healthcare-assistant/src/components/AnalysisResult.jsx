function AnalysisResult({ result, loading }) {
  if (!result && !loading) return null

  return (
    <section className="card">
      <h2>AI Analysis</h2>
      {loading ? (
        <p className="hint">Reviewing patient information...</p>
      ) : (
        <div className="result-text">{result}</div>
      )}
    </section>
  )
}

export default AnalysisResult