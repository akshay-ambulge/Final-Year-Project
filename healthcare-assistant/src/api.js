export async function analyseCase({ patient, symptoms, history, files, images, question, language }) {
  const formData = new FormData()
  formData.append('patient', JSON.stringify(patient))
  formData.append('symptoms', symptoms)
  formData.append('history', JSON.stringify(history))
  formData.append('question', question)
  formData.append('language', language)
  files.forEach((f) => formData.append('files', f))
  images.forEach((f) => formData.append('images', f))

  const response = await fetch('http://localhost:8000/analyse', {
    method: 'POST',
    body: formData,
  })

  if (!response.ok) {
    throw new Error('Server error')
  }
  return response.json()
}