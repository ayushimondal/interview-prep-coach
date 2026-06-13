import { useRef } from 'react'

function FileDropzone({ label, file, onFileSelect }) {
  const inputRef = useRef(null)

  const handleDrop = (e) => {
    e.preventDefault()
    const dropped = e.dataTransfer.files[0]
    if (dropped && dropped.type === 'application/pdf') {
      onFileSelect(dropped)
    }
  }

  return (
    <div
      onClick={() => inputRef.current.click()}
      onDrop={handleDrop}
      onDragOver={(e) => e.preventDefault()}
      className="border-2 border-dashed border-gray-600 rounded-xl p-8 cursor-pointer hover:border-indigo-400 hover:bg-indigo-950/20 transition-all text-center"
    >
      <input
        ref={inputRef}
        type="file"
        accept=".pdf"
        className="hidden"
        onChange={(e) => onFileSelect(e.target.files[0])}
      />
      <p className="text-gray-400 text-sm mb-1">{label}</p>
      {file
        ? <p className="text-indigo-400 font-medium">{file.name}</p>
        : <p className="text-gray-600 text-xs">click or drag & drop a PDF</p>
      }
    </div>
  )
}

export default FileDropzone