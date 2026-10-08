export function getMockResponse({ patient, symptoms, files, question }) {
  const name = patient.name || 'the patient'

  return {
    summary:
      `Based on the information provided for ${name}, the reported symptoms ` +
      `(${symptoms}) may be consistent with an acute infection. ` +
      `Clinical correlation and further investigation are recommended.`,

    observations: [
      'Symptoms suggest a possible viral or bacterial infection.',
      `${files.length} document(s) were provided for review.`,
      'Allergies and current medications should be checked before any treatment.',
    ],

    question: question,
    answer: question
      ? 'This is a sample answer. The real AI will answer your question using the patient data and medical sources.'
      : '',

    evidence: [
      {
        title: 'Guideline: Evaluation of acute fever in adults',
        source: 'Sample - Clinical guideline',
        type: 'Medical source',
        excerpt:
          'Placeholder text. The real system will show the exact passage that was retrieved from a trusted source.',
      },
      {
        title: 'Review: Common causes of persistent cough',
        source: 'Sample - Journal article',
        type: 'Medical source',
        excerpt:
          'Placeholder text. This will be replaced by retrieved content from the knowledge base.',
      },
      ...files.map((f) => ({
        title: f.name,
        source: 'Uploaded by clinician',
        type: 'Patient document',
        excerpt:
          'Content of this document will be extracted and used by the AI.',
      })),
    ],
  }
}