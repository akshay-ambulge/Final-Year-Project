import { useState } from 'react'
import EvidenceList from './EvidenceList'
import PatientSummary from './PatientSummary'
import { downloadReport, printReport } from '../report'
import VerificationPanel from './VerificationPanel'

function AnalysisResult({ result, loading, patient, symptoms, history, files }) {
  const [tab, setTab] = useState('analysis')

  if (!result && !loading) return null

  return (
    <section className="card">
      <h2>Results</h2>

      {loading ? (
        <p className="hint">Reviewing patient information...</p>
      ) : (
        <>
          <div className="tabs">
            <button
              className={tab === 'analysis' ? 'tab active' : 'tab'}
              onClick={() => setTab('analysis')}
            >
              AI Analysis
            </button>
            <button
              className={tab === 'evidence' ? 'tab active' : 'tab'}
              onClick={() => setTab('evidence')}
            >
              Supporting Evidence
            </button>
            <button
              className={tab === 'summary' ? 'tab active' : 'tab'}
              onClick={() => setTab('summary')}
            >
              Patient Summary
            </button>
          </div>

          {tab === 'analysis' && (
            <div>
              <h3 className="sub">Summary of findings</h3>
              <p className="para">{result.summary}</p>

              <h3 className="sub">Key observations</h3>
              <ul className="obs-list">
                {result.observations.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>

              {result.question && (
                <>
                  <h3 className="sub">Your question</h3>
                  <p className="para"><strong>{result.question}</strong></p>
                  <p className="para">{result.answer}</p>
                </>
              )}

              <VerificationPanel verification={result.verification} />

              <p className="notice">
                For decision support only. Final clinical decisions rest with
                the healthcare professional.
              </p>
            </div>
          )}

          {tab === 'evidence' && <EvidenceList evidence={result.evidence} />}

          {tab === 'summary' && (
            <PatientSummary
              patient={patient}
              symptoms={symptoms}
              history={history}
              files={files}
              result={result}
            />
          )}

          <div className="report-bar">
            <button
              className="btn-primary"
              onClick={() =>
                printReport({ patient, symptoms, history, files, result })
              }
            >
              Save as PDF
            </button>
            <button
              className="btn-secondary"
              onClick={() =>
                downloadReport({ patient, symptoms, history, files, result })
              }
            >
              Download as Text
            </button>
          </div>
        </>
      )}
    </section>
  )
}

export default AnalysisResult