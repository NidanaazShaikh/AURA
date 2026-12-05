
import { useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import { PDFDocument } from 'pdf-lib'
import { encryptPDF } from '@pdfsmaller/pdf-encrypt'
import { compressPDF as compressPdfFile } from '@fileslim/compress'
import './PDFTools.css'

type ToolName = 'merge' | 'split' | 'lock' | 'compress'

type PDFFileItem = {
  id: string
  file: File
}

function PDFTools() {
  const [files, setFiles] = useState<PDFFileItem[]>([])
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [activeTool, setActiveTool] = useState<ToolName | null>(null)
  const [message, setMessage] = useState('')
  const [startPage, setStartPage] = useState('1')
  const [endPage, setEndPage] = useState('1')
  const [password, setPassword] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [compressionMode, setCompressionMode] =
  useState<'target' | 'reduce'>('target')

  const [targetSize, setTargetSize] = useState('2')
  const [targetUnit, setTargetUnit] = useState<'KB' | 'MB' | 'GB'>('MB')

  const [reduceAmount, setReduceAmount] = useState('500')
  const [reduceUnit, setReduceUnit] = useState<'KB' | 'MB' | 'GB'>('KB')

  const selectedFiles = files.filter((item) =>
    selectedIds.includes(item.id)
  )

  const downloadPDF = (bytes: Uint8Array, filename: string) => {
    const blob = new Blob([new Uint8Array(bytes)], {
      type: 'application/pdf',
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    link.remove()

    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const askFilename = (suggestedName: string): string | null => {
    const answer = window.prompt(
      'Enter a name for your downloaded PDF:',
      suggestedName
    )

    if (answer === null) return null

    const cleanedName = answer.trim().replace(/[<>:"/\\|?*\u0000-\u001F]/g, '_')

    if (!cleanedName || cleanedName === '.pdf') {
      window.alert('Please enter a valid filename.')
      return null
    }

    return cleanedName.toLowerCase().endsWith('.pdf')
      ? cleanedName
      : `${cleanedName}.pdf`
  }

  const askFilenames = (
    names: string[]
  ): string[] | null => {
    const result: string[] = []

    for (const name of names) {
      const filename = askFilename(name)

      if (filename === null) return null

      result.push(filename)
    }

    return result
  }

  const baseName = (filename: string) =>
    filename.replace(/\.pdf$/i, '')

  const handleFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files ?? [])
    const pdfFiles = selectedFiles.filter(
      (file) =>
        file.type === 'application/pdf' ||
        file.name.toLowerCase().endsWith('.pdf')
    )

    const newItems = pdfFiles.map((file) => ({
      id: crypto.randomUUID(),
      file,
    }))

    setFiles((previous) => [...previous, ...newItems])
    setSelectedIds((previous) => [
      ...previous,
      ...newItems.map((item) => item.id),
    ])

    setMessage(
      pdfFiles.length !== selectedFiles.length
        ? 'Some files were skipped because they are not PDFs.'
        : pdfFiles.length
          ? `${pdfFiles.length} PDF file(s) added and selected.`
          : 'Please select valid PDF files.'
    )

    event.target.value = ''
  }

  const toggleFile = (id: string) => {
    setSelectedIds((previous) =>
      previous.includes(id)
        ? previous.filter((itemId) => itemId !== id)
        : [...previous, id]
    )
    setMessage('')
  }

  const selectAll = () => {
    setSelectedIds(files.map((item) => item.id))
    setMessage('All PDFs selected.')
  }

  const deselectAll = () => {
    setSelectedIds([])
    setMessage('All PDFs deselected.')
  }

  const removeFile = (id: string) => {
    setFiles((previous) =>
      previous.filter((item) => item.id !== id)
    )
    setSelectedIds((previous) =>
      previous.filter((itemId) => itemId !== id)
    )
    setMessage('')
  }

  const runTool = async (
    tool: ToolName,
    operation: () => Promise<void>
  ) => {
    if (activeTool) return

    setActiveTool(tool)
    setMessage('Processing your PDF files...')

    try {
      await operation()
    } catch (error) {
      console.error(`${tool} PDF failed:`, error)

      setMessage(
        error instanceof Error
          ? `Could not complete the operation: ${error.message}`
          : 'Could not process the PDF. Check that the file is valid and not password-protected.'
      )
    } finally {
      setActiveTool(null)
    }
  }

  const mergePDFs = () =>
    runTool('merge', async () => {
      if (selectedFiles.length < 2) {
        setMessage('Select at least two PDFs to merge.')
        return
      }

      const filename = askFilename('AURA-Merged.pdf')

      if (!filename) {
        setMessage('Download cancelled.')
        return
      }

      const mergedPDF = await PDFDocument.create()

      for (const item of selectedFiles) {
        const sourcePDF = await PDFDocument.load(
          await item.file.arrayBuffer()
        )

        const pages = await mergedPDF.copyPages(
          sourcePDF,
          sourcePDF.getPageIndices()
        )

        pages.forEach((page) => mergedPDF.addPage(page))
      }

      const bytes = await mergedPDF.save()
      downloadPDF(bytes, filename)
      setMessage(`Merged ${selectedFiles.length} PDFs into ${filename}.`)
    })

  const splitPDF = () =>
    runTool('split', async () => {
      if (selectedFiles.length === 0) {
        setMessage('Select at least one PDF to split.')
        return
      }

      const start = Number(startPage)
      const end = Number(endPage)

      if (
        !Number.isInteger(start) ||
        !Number.isInteger(end) ||
        start < 1 ||
        end < start
      ) {
        setMessage('Enter a valid page range, for example 1 to 3.')
        return
      }

      const filenames = askFilenames(
        selectedFiles.map(
          (item) => `${baseName(item.file.name)}-Split.pdf`
        )
      )

      if (!filenames) {
        setMessage('Download cancelled.')
        return
      }

      let completed = 0

      for (let index = 0; index < selectedFiles.length; index++) {
        const item = selectedFiles[index]
        const sourcePDF = await PDFDocument.load(
          await item.file.arrayBuffer()
        )

        const pageCount = sourcePDF.getPageCount()

        if (end > pageCount) {
          throw new Error(
            `${item.file.name} has ${pageCount} pages. Choose a valid page range for every selected PDF.`
          )
        }

        const outputPDF = await PDFDocument.create()
        const pageIndices = Array.from(
          { length: end - start + 1 },
          (_, pageIndex) => start - 1 + pageIndex
        )

        const pages = await outputPDF.copyPages(
          sourcePDF,
          pageIndices
        )

        pages.forEach((page) => outputPDF.addPage(page))

        const bytes = await outputPDF.save()
        downloadPDF(bytes, filenames[index])
        completed++
      }

      setMessage(
        `Split ${completed} PDF file(s) successfully.`
      )
    })

  const lockPDF = () =>
    runTool('lock', async () => {
      if (selectedFiles.length === 0) {
        setMessage('Select at least one PDF to lock.')
        return
      }

      if (!password) {
        setMessage('Please enter a password.')
        return
      }

      const filenames = askFilenames(
        selectedFiles.map(
          (item) => `${baseName(item.file.name)}-Locked.pdf`
        )
      )

      if (!filenames) {
        setMessage('Download cancelled.')
        return
      }

      let completed = 0

      for (let index = 0; index < selectedFiles.length; index++) {
        const item = selectedFiles[index]
        const sourceBytes = new Uint8Array(
          await item.file.arrayBuffer()
        )

        const encryptedBytes = await encryptPDF(
          sourceBytes,
          password
        )

        downloadPDF(encryptedBytes, filenames[index])
        completed++
      }

      setPassword('')
      setMessage(
        `Locked ${completed} PDF file(s). Test each downloaded file by opening it and entering your password.`
      )
    })

  
const compressPDF = () =>
  runTool('compress', async () => {
    if (selectedFiles.length === 0) {
      setMessage('Select at least one PDF to compress.')
      return
    }

    const toBytes = (
      value: string,
      unit: 'KB' | 'MB' | 'GB'
    ) => {
      const amount = Number(value)
      if (!Number.isFinite(amount) || amount <= 0) return 0

      const multiplier =
        unit === 'KB' ? 1024 :
        unit === 'MB' ? 1024 * 1024 :
        1024 * 1024 * 1024

      return amount * multiplier
    }

    const requestedBytes =
      compressionMode === 'target'
        ? toBytes(targetSize, targetUnit)
        : toBytes(reduceAmount, reduceUnit)

    if (requestedBytes <= 0) {
      setMessage('Enter a valid size greater than zero.')
      return
    }

    const filenames = askFilenames(
      selectedFiles.map(
        item => `${baseName(item.file.name)}-Compressed.pdf`
      )
    )

    if (!filenames) {
      setMessage('Download cancelled.')
      return
    }

    const formatSize = (bytes: number) =>
      bytes >= 1024 * 1024
        ? `${(bytes / (1024 * 1024)).toFixed(2)} MB`
        : `${(bytes / 1024).toFixed(1)} KB`

    const results: string[] = []

    for (let index = 0; index < selectedFiles.length; index++) {
      const item = selectedFiles[index]
      const originalSize = item.file.size

      const targetBytes =
        compressionMode === 'target'
          ? requestedBytes
          : originalSize - requestedBytes

      if (targetBytes <= 0) {
        results.push(
          `${item.file.name}: requested reduction is too large; skipped.`
        )
        continue
      }

      let bestBlob: Blob = item.file

      for (const mode of ['balanced', 'high', 'maximum'] as const) {
        const result = await compressPdfFile(item.file, {
          mode,
          stripMetadata: true,
        })

        if (result.blob.size < bestBlob.size) {
          bestBlob = result.blob
        }

        if (bestBlob.size <= targetBytes) break
      }

      downloadPDF(
        new Uint8Array(await bestBlob.arrayBuffer()),
        filenames[index]
      )

      const finalSize = bestBlob.size
      const savedPercent =
        ((originalSize - finalSize) / originalSize * 100).toFixed(1)

      results.push(
        `${item.file.name}: ${formatSize(originalSize)} → ${formatSize(finalSize)}; saved ${savedPercent}%. ${
          finalSize <= targetBytes
            ? 'Target reached.'
            : 'Target not reached; downloaded the smallest result found.'
        }`
      )
    }

    setMessage(results.join(' | '))
  })


  return (
    <div className="pdf-page">
      <header className="pdf-header">
        <div>
          <span className="pdf-eyebrow">AURA WORKSPACE</span>
          <h1>PDF Tools</h1>
          <p>Manage your documents in one simple workspace.</p>
        </div>

        <div className="pdf-count">
          <span>📄</span>
          {selectedIds.length} of {files.length} selected
        </div>
      </header>

      <section className="pdf-upload-card">
        <div className="pdf-upload-icon">↑</div>
        <h2>Upload your PDF files</h2>
        <p>
          Select the PDFs you want to work with. You can change
          your selection at any time.
        </p>

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,application/pdf"
          multiple
          hidden
          onChange={handleFiles}
        />

        <button
          type="button"
          className="pdf-primary-button"
          onClick={() => fileInputRef.current?.click()}
          disabled={activeTool !== null}
        >
          + Choose PDF files
        </button>

        <small>PDF files only · Select multiple files</small>
      </section>

      <section className="pdf-files-section">
        <div className="pdf-section-heading">
          <div>
            <h2>Your documents</h2>
            <p>Choose exactly which files each tool should process.</p>
          </div>

          <div className="pdf-selection-controls">
            <button
              type="button"
              onClick={selectAll}
              disabled={files.length === 0 || activeTool !== null}
            >
              Select All
            </button>
            <button
              type="button"
              onClick={deselectAll}
              disabled={selectedIds.length === 0 || activeTool !== null}
            >
              Deselect All
            </button>
          </div>
        </div>

        {files.length === 0 ? (
          <div className="pdf-empty-state">
            <span>📁</span>
            <p>No documents uploaded yet.</p>
          </div>
        ) : (
          <div className="pdf-file-list">
            {files.map((item) => (
              <article
                className={`pdf-file-item ${
                  selectedIds.includes(item.id) ? 'is-selected' : ''
                }`}
                key={item.id}
              >
                <input
                  className="pdf-file-checkbox"
                  type="checkbox"
                  checked={selectedIds.includes(item.id)}
                  onChange={() => toggleFile(item.id)}
                  disabled={activeTool !== null}
                  aria-label={`Select ${item.file.name}`}
                />

                <div className="pdf-file-icon">PDF</div>

                <div className="pdf-file-info">
                  <strong>{item.file.name}</strong>
                  <small>
                    {(item.file.size / (1024 * 1024)).toFixed(2)} MB
                  </small>
                </div>

                <button
                  type="button"
                  className="pdf-remove-button"
                  onClick={() => removeFile(item.id)}
                  disabled={activeTool !== null}
                  aria-label={`Remove ${item.file.name}`}
                >
                  Remove
                </button>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="pdf-actions-section">
        <h2>PDF actions</h2>
        <p>Tools will process only the checked PDFs.</p>

        <div className="pdf-action-grid">
          <article className="pdf-action-card">
            <span>📑</span>
            <h3>Merge PDFs</h3>
            <p>Combine two or more selected PDFs into one document.</p>
            <button
              type="button"
              className="pdf-primary-button"
              onClick={mergePDFs}
              disabled={activeTool !== null}
            >
              {activeTool === 'merge' ? 'Merging...' : 'Merge & Download'}
            </button>
          </article>

          <article className="pdf-action-card">
            <span>✂️</span>
            <h3>Split PDF</h3>
            <p>Extract the same page range from every selected PDF.</p>

            <div className="pdf-tool-fields">
              <label>
                Start page
                <input
                  type="number"
                  min="1"
                  value={startPage}
                  onChange={(event) => setStartPage(event.target.value)}
                  disabled={activeTool !== null}
                />
              </label>

              <label>
                End page
                <input
                  type="number"
                  min="1"
                  value={endPage}
                  onChange={(event) => setEndPage(event.target.value)}
                  disabled={activeTool !== null}
                />
              </label>
            </div>

            <button
              type="button"
              className="pdf-primary-button"
              onClick={splitPDF}
              disabled={activeTool !== null}
            >
              {activeTool === 'split' ? 'Splitting...' : 'Split & Download'}
            </button>
          </article>

          <article className="pdf-action-card">
            <span>🔒</span>
            <h3>Lock PDF</h3>
            <p>Protect each selected PDF with your password.</p>

            <label className="pdf-password-field">
              PDF password
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter password"
                autoComplete="new-password"
                disabled={activeTool !== null}
              />
            </label>

            <button
              type="button"
              className="pdf-primary-button"
              onClick={lockPDF}
              disabled={activeTool !== null}
            >
              {activeTool === 'lock' ? 'Locking...' : 'Lock & Download'}
            </button>
          </article>

          <article className="pdf-action-card">
              <span>📦</span>
              <h3>Compress PDF</h3>
              <p>Choose your preferred file-size reduction.</p>

                  <div className="pdf-tool-fields">
              <label>
                Compression goal
                  <select
                     value={compressionMode}
                       onChange={(event) =>
                        setCompressionMode(
                          event.target.value as 'target' | 'reduce'
                            )
                            }
                            disabled={activeTool !== null}
                  >
                           <option value="target">Target file size</option>
                      <option value="reduce">Reduce file size by</option>
                  </select>
                </label>

      {compressionMode === 'target' ? (
        <div className="pdf-tool-fields">
          <label>
            Target size
            <input
              type="number"
              min="0.01"
              step="any"
              value={targetSize}
              onChange={(event) => setTargetSize(event.target.value)}
              disabled={activeTool !== null}
            />
          </label>

          <label>
            Unit
            <select
              value={targetUnit}
              onChange={(event) =>
                setTargetUnit(event.target.value as 'KB' | 'MB' | 'GB')
              }
              disabled={activeTool !== null}
            >
              <option value="KB">KB</option>
              <option value="MB">MB</option>
              <option value="GB">GB</option>
            </select>
          </label>
        </div>
      ) : (
        <div className="pdf-tool-fields">
          <label>
            Reduce by
            <input
              type="number"
              min="0.01"
              step="any"
              value={reduceAmount}
              onChange={(event) => setReduceAmount(event.target.value)}
              disabled={activeTool !== null}
            />
          </label>

          <label>
            Unit
            <select
              value={reduceUnit}
              onChange={(event) =>
                setReduceUnit(event.target.value as 'KB' | 'MB' | 'GB')
              }
              disabled={activeTool !== null}
            >
              <option value="KB">KB</option>
              <option value="MB">MB</option>
              <option value="GB">GB</option>
            </select>
          </label>
        </div>
      )}
    </div>

    <button
      type="button"
      className="pdf-primary-button"
      onClick={compressPDF}
      disabled={activeTool !== null}
    >
      {activeTool === 'compress'
        ? 'Compressing...'
        : 'Compress & Download'}
    </button>
  </article>
        </div>

        {message && (
          <p role="status" aria-live="polite">
            {message}
          </p>
        )}
      </section>
    </div>
  )
}

export default PDFTools
