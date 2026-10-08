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

  const blob = new Blob([lines.join('\n')], { type: 'text/plain' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  const fileName = (patient.name || 'patient').trim().replace(/\s+/g, '_')

  link.href = url
  link.download = `report_${fileName}.txt`
  link.click()
  URL.revokeObjectURL(url)
}