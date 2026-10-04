function FileUpload({ files, setFiles }) {
  const handleSelect = (e) => {
    const selected = Array.from(e.target.files)
    setFiles([...files, ...selected])
    e.target.value = ''
  }

  const removeFile = (index) => {
    setFiles(files.filter((_, i) => i !== index))
  }

  return (
    <section className="card">
      <h2>4. Medical Documents</h2>

      <p className="hint">
        Lab reports, prescriptions, discharge summaries (PDF or image).
      </p>

      <input
        type="file"
        multiple
        accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
        onChange={handleSelect}
      />

      {files.length > 0 && (
        <ul className="file-list">
          {files.map((file, index) => (
            <li key={index}>
              <span>
                {file.name} ({Math.round(file.size / 1024)} KB)
              </span>
              <button
                type="button"
                className="link-btn"
                onClick={() => removeFile(index)}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default FileUpload