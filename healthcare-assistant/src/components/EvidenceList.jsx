function EvidenceList({ evidence }) {
  return (
    <div>
      <p className="hint">
        Sample evidence is shown. The final system will list the sources
        retrieved by the RAG pipeline here.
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