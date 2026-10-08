import { useState } from 'react'
import './App.css'
import PatientForm from './components/PatientForm'
import Symptoms from './components/Symptoms'
import MedicalHistory from './components/MedicalHistory'
import FileUpload from './components/FileUpload'
import QuestionBox from './components/QuestionBox'
import AnalysisResult from './components/AnalysisResult'
import { analyseCase } from './api'
import LanguageSelect from './components/LanguageSelect'
import ImageUpload from './components/ImageUpload'

const emptyPatient = { name: '', age: '', sex: '', notes: '' }
const emptyHistory = { diseases: '', allergies: '', medications: '', other: '' }


function App() {

  const [patient, setPatient] = useState(emptyPatient)
  const [symptoms, setSymptoms] = useState('')
  const [history, setHistory] = useState(emptyHistory)
  const [files, setFiles] = useState([])
  const [images, setImages] = useState([])
  const [question, setQuestion] = useState('')
  const [language, setLanguage] = useState('English')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleAnalyse = async () => {
    if (!symptoms.trim()) {
      alert('Please enter the symptoms before analysing.')
      return
    }

    setLoading(true)
    setResult(null)

    try {
      const data = await analyseCase({ patient, symptoms, history, files, images, question, language })
      setResult(data)
    } catch (error) {
      alert('Could not reach the server. Is the backend running?')
    }

    setLoading(false)
  }

  const handleReset = () => {
    setPatient(emptyPatient)
    setSymptoms('')
    setHistory(emptyHistory)
    setFiles([])
    setImages([])
    setQuestion('')
    setResult(null)
    setLoading(false)
  }

  return (
    <div>
      <header className="header">
        <h1>Healthcare Decision Support Assistant</h1>
        <p>For use by healthcare professionals</p>
      </header>

      <main className="main">
        <LanguageSelect language={language} setLanguage={setLanguage} />
        <PatientForm patient={patient} setPatient={setPatient} />
        <Symptoms symptoms={symptoms} setSymptoms={setSymptoms} />
        <MedicalHistory history={history} setHistory={setHistory} />   
        <FileUpload files={files} setFiles={setFiles} />
        <ImageUpload images={images} setImages={setImages} />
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
        <AnalysisResult
          result={result}
          loading={loading}
          patient={patient}
          symptoms={symptoms}
          history={history}
          files={files}
        />       
      </main>
      <footer className="footer">
        Academic prototype. Use fictional patient data only. Not a substitute for clinical judgement.
      </footer>
    </div>
  )
}

export default App