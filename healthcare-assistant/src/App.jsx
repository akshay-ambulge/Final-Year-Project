import { useState } from 'react'
import './App.css'
import PatientForm from './components/PatientForm'
import Symptoms from './components/Symptoms'
import MedicalHistory from './components/MedicalHistory'
import FileUpload from './components/FileUpload'
import QuestionBox from './components/QuestionBox'
import AnalysisResult from './components/AnalysisResult'

const emptyPatient = { name: '', age: '', sex: '', notes: '' }
const emptyHistory = { diseases: '', allergies: '', medications: '', other: '' }


function App() {

  const [patient, setPatient] = useState(emptyPatient)
  const [symptoms, setSymptoms] = useState('')
  const [history, setHistory] = useState(emptyHistory)
  const [files, setFiles] = useState([])
  const [question, setQuestion] = useState('')
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)

  const handleAnalyse = () => {
    if (!symptoms.trim()) {
      alert('Please enter the symptoms before analysing.')
      return
    }

    setLoading(true)
    setResult('')

    setTimeout(() => {
      setResult(
        `Case summary for ${patient.name || 'the patient'}\n\n` +
        `Reported symptoms: ${symptoms}\n\n` +
        `Documents reviewed: ${files.length}\n\n` +
        `Question: ${question || 'No specific question asked'}\n\n` +
        `Preliminary observations:\n` +
        `- This is a sample response. The AI model is not connected yet.\n` +
        `- The final system will show evidence-based findings here.`
      )
      setLoading(false)
    }, 2000)
  }

  const handleReset = () => {
    setPatient(emptyPatient)
    setSymptoms('')
    setHistory(emptyHistory)
    setFiles([])
    setQuestion('')
    setResult('')
    setLoading(false)
  }

  return (
    <div>
      <header className="header">
        <h1>Healthcare Decision Support Assistant</h1>
        <p>For use by healthcare professionals</p>
      </header>

      <main className="main">
        <PatientForm patient={patient} setPatient={setPatient} />
        <Symptoms symptoms={symptoms} setSymptoms={setSymptoms} />
        <MedicalHistory history={history} setHistory={setHistory} />   
        <FileUpload files={files} setFiles={setFiles} />
        <QuestionBox question={question} setQuestion={setQuestion} />    
        <div className="actions">
          <button
            className="btn-primary"
            onClick={handleAnalyse}
            disabled={loading}
          >
            {loading ? 'Analysing...' : 'Analyse'}
          </button>
          <button className="btn-secondary" onClick={handleReset}>
            Clear / Reset Case
          </button>
        </div>
        <AnalysisResult result={result} loading={loading} />         
      </main>
    </div>
  )
}

export default App