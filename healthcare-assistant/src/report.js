export function getSummaryRows({ patient, symptoms, history, files, result }) {
  const none = 'Not provided'

  const patientLine = [
    patient.name,
    patient.age && `${patient.age} yrs`,
    patient.sex,
  ]
    .filter(Boolean)
    .join(', ')

  return [
    { label: 'Patient', value: patientLine || none },
    { label: 'Basic information', value: patient.notes || none },
    { label: 'Current symptoms', value: symptoms || none },
    { label: 'Previous diseases', value: history.diseases || none },
    { label: 'Allergies', value: history.allergies || none },
    { label: 'Current medications', value: history.medications || none },
    { label: 'Other history', value: history.other || none },
    {
      label: 'Reports uploaded',
      value: files.length ? files.map((f) => f.name).join(', ') : 'None',
    },
    {
      label: 'Medical images',
      value:
        result.image_findings && result.image_findings.length
          ? result.image_findings.map((i) => i.name).join(', ')
          : 'None',
    },
    { label: 'AI findings', value: result.summary },
  ]
}

export function downloadReport({ patient, symptoms, history, files, result }) {
  const rows = getSummaryRows({ patient, symptoms, history, files, result })
  const lines = []

  lines.push('HEALTHCARE DECISION SUPPORT REPORT')
  lines.push(`Generated: ${new Date().toLocaleString()}`)
  lines.push('')
  lines.push('PATIENT SUMMARY')
  lines.push('----------------')
  rows.forEach((r) => lines.push(`${r.label}: ${r.value}`))
  lines.push('')
  lines.push('AI ANALYSIS')
  lines.push('----------------')
  lines.push(result.summary)
  lines.push('')
  lines.push('Key observations:')
  result.observations.forEach((o) => lines.push(`- ${o}`))

  if (result.question) {
    lines.push('')
    lines.push(`Question: ${result.question}`)
    lines.push(`Answer: ${result.answer}`)
  }

  lines.push('')
  if (result.verification) {
    const v = result.verification
    lines.push('')
    lines.push('VERIFICATION')
    lines.push('----------------')
    lines.push(`Confidence: ${v.confidence}`)
    v.unsupported_claims.forEach((c) => lines.push(`Not fully supported: ${c}`))
    v.safety_flags.forEach((s) => lines.push(`Safety flag: ${s}`))
  }
  lines.push('SUPPORTING EVIDENCE')
  lines.push('----------------')
  result.evidence.forEach((e, i) => {
    lines.push(`${i + 1}. ${e.title} (${e.source})`)
  })

  lines.push('')
  lines.push('Note: For decision support only. Final decisions rest with the healthcare professional.')

  const blob = new Blob(['\uFEFF' + lines.join('\n')], {
    type: 'text/plain;charset=utf-8',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  const fileName = (patient.name || 'patient').trim().replace(/\s+/g, '_')

  link.href = url
  link.download = `report_${fileName}.txt`
  link.click()
  URL.revokeObjectURL(url)
}

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\n/g, '<br>')
}

export function printReport({ patient, symptoms, history, files, result }) {
  const rows = getSummaryRows({ patient, symptoms, history, files, result })
  const v = result.verification

  const summaryRows = rows
    .map((r) => `<tr><th>${esc(r.label)}</th><td>${esc(r.value)}</td></tr>`)
    .join('')

  const observations = result.observations
    .map((o) => `<li>${esc(o)}</li>`)
    .join('')

  const evidence = result.evidence
    .map(
      (e, i) =>
        `<p><strong>[${i + 1}] ${esc(e.title)}</strong><br>
         <small>${esc(e.type)} | ${esc(e.source)}</small><br>${esc(e.excerpt)}</p>`
    )
    .join('')

  const verification = v
    ? `<h2>Verification</h2>
       <p>Confidence: <strong>${esc(v.confidence)}</strong> | Re-checks: ${v.retries}</p>
       ${v.unsupported_claims.length
          ? '<p><strong>Not fully supported:</strong></p><ul>' +
            v.unsupported_claims.map((c) => `<li>${esc(c)}</li>`).join('') + '</ul>'
          : ''}
       ${v.safety_flags.length
          ? '<p><strong>Safety flags:</strong></p><ul>' +
            v.safety_flags.map((s) => `<li>${esc(s)}</li>`).join('') + '</ul>'
          : ''}`
    : ''

  const html = `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>Clinical Decision Support Report</title>
<style>
  body { font-family: "Segoe UI", "Nirmala UI", Arial, sans-serif; color: #222;
         margin: 28px; font-size: 13px; line-height: 1.55; }
  h1 { font-size: 20px; color: #1f3a5f; margin: 0 0 2px; }
  h2 { font-size: 15px; color: #1f3a5f; border-bottom: 1px solid #ccd; padding-bottom: 3px; margin-top: 22px; }
  table { width: 100%; border-collapse: collapse; }
  th, td { border: 1px solid #ccd; padding: 6px 8px; text-align: left; vertical-align: top; }
  th { width: 28%; background: #f3f5f8; }
  .meta { color: #666; font-size: 12px; }
  .notice { margin-top: 24px; padding: 8px; border: 1px solid #ecd9a0; background: #fff8e1; font-size: 12px; }
  p { margin: 6px 0; }
</style></head>
<body>
  <h1>Healthcare Decision Support Report</h1>
  <div class="meta">Generated: ${esc(new Date().toLocaleString())}</div>

  <h2>Patient Summary</h2>
  <table>${summaryRows}</table>

  <h2>AI Analysis</h2>
  <p>${esc(result.summary)}</p>
  <p><strong>Key observations</strong></p>
  <ul>${observations}</ul>
  ${result.question
      ? `<p><strong>Question:</strong> ${esc(result.question)}</p><p>${esc(result.answer)}</p>`
      : ''}

  ${verification}

  <h2>Supporting Evidence</h2>
  ${evidence}

  <div class="notice">For decision support only. Final clinical decisions rest with the healthcare professional.</div>
</body></html>`

  const w = window.open('', '_blank')
  if (!w) {
    alert('Please allow pop-ups for this site to save the PDF.')
    return
  }
  w.document.write(html)
  w.document.close()
  w.focus()
  setTimeout(() => w.print(), 400)
}