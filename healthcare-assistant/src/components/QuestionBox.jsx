function QuestionBox({ question, setQuestion }) {
  return (
    <section className="card">
      <h2>5. Your Question</h2>
      <div className="field">
        <label>Ask something about this case</label>
        <textarea
          rows="3"
          placeholder="e.g. What are the possible causes of these symptoms?"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
      </div>
    </section>
  )
}

export default QuestionBox