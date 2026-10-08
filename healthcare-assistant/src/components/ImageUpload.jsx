import { useMemo } from 'react'

const MAX_IMAGES = 3

function ImageUpload({ images, setImages }) {
  const previews = useMemo(
    () => images.map((f) => URL.createObjectURL(f)),
    [images]
  )

  const handleSelect = (e) => {
    const selected = Array.from(e.target.files)
    const room = MAX_IMAGES - images.length
    if (selected.length > room) {
      alert(`You can add up to ${MAX_IMAGES} images.`)
    }
    setImages([...images, ...selected.slice(0, Math.max(room, 0))])
    e.target.value = ''
  }

  const removeImage = (index) => {
    setImages(images.filter((_, i) => i !== index))
  }

  return (
    <section className="card">
      <h2>5. Medical Images (optional)</h2>

      <p className="hint">
        X-ray, scan, ECG or clinical photo (JPG or PNG, up to {MAX_IMAGES} images).
      </p>

      <input
        type="file"
        multiple
        accept=".jpg,.jpeg,.png"
        onChange={handleSelect}
        disabled={images.length >= MAX_IMAGES}
      />

      {images.length > 0 && (
        <div className="thumb-row">
          {images.map((file, index) => (
            <div className="thumb" key={index}>
              <img src={previews[index]} alt={file.name} />
              <div className="thumb-name">{file.name}</div>
              <button
                type="button"
                className="link-btn"
                onClick={() => removeImage(index)}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

export default ImageUpload