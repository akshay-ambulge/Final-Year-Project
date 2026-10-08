function EvidenceList({ evidence }) {
  return (
    <div>
    <p className="hint">
        Passages retrieved from the medical knowledge base, followed by the
        documents uploaded for this case. Numbers match the citations in the analysis.
    </p>

      {evidence.map((item, i) => (
        <div className="evidence-item" key={i}>
          <h4>{i + 1}. {item.title}</h4>
          <div className="evidence-meta">
            {item.type} | {item.source}
          </div>
          <p>{item.excerpt}</p>
        </div>
      ))}
    </div>
  )
}

export default EvidenceList