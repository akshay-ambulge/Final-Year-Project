function VerificationPanel({ verification }) {
  if (!verification) return null

  const { supported, unsupported_claims, safety_flags, confidence, retries } =
    verification

  let status = 'Verification unavailable.'
  let cls = 'verify-box'
  if (supported === true) {
    status = 'All claims were checked against the retrieved sources.'
    cls = 'verify-box verify-ok'
  } else if (supported === false) {
    status = 'Some claims could not be fully supported by the sources.'
    cls = 'verify-box verify-warn'
  }

  return (
    <div className={cls}>
      <strong>Verification</strong>
      <p>{status}</p>
      <p>
        Confidence: <strong>{confidence}</strong> | Re-checks performed: {retries}
      </p>

      {unsupported_claims.length > 0 && (
        <>
          <p><strong>Not fully supported:</strong></p>
          <ul>
            {unsupported_claims.map((c, i) => <li key={i}>{c}</li>)}
          </ul>
        </>
      )}

      {safety_flags.length > 0 && (
        <>
          <p><strong>Safety flags:</strong></p>
          <ul>
            {safety_flags.map((s, i) => <li key={i}>{s}</li>)}
          </ul>
        </>
      )}
    </div>
  )
}

export default VerificationPanel