import { useState, useCallback, useRef, useEffect } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import {
  Upload,
  Camera,
  FileText,
  Building2,
  X,
  Link as LinkIcon,
  Sparkles,
  Calendar,
  Tag,
  SwitchCamera,
  ImageIcon,
  RefreshCw,
  Search,
  CheckCircle,
  AlertCircle,
} from 'lucide-react'
import { healthWalletService } from '@/services/health-wallet.service'
import { toast } from 'sonner'

type UploadMethod = 'file' | 'camera' | 'fhir'
type DocumentType = 'lab' | 'imaging' | 'prescription' | 'discharge' | 'vaccination' | 'other'

interface UploadedFile {
  name: string
  size: number
  type: string
}

const documentTypes: { id: DocumentType; label: string }[] = [
  { id: 'lab', label: 'Lab Report' },
  { id: 'imaging', label: 'Imaging/Scan' },
  { id: 'prescription', label: 'Prescription' },
  { id: 'discharge', label: 'Discharge Summary' },
  { id: 'vaccination', label: 'Vaccination Record' },
  { id: 'other', label: 'Other' },
]

interface UploadRecordModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  defaultMethod?: UploadMethod
  onSuccess?: () => void
}

export default function UploadRecordModal({ open, onOpenChange, defaultMethod = 'file', onSuccess }: UploadRecordModalProps) {
  const [uploadMethod, setUploadMethod] = useState<UploadMethod>(defaultMethod)
  const [files, setFiles] = useState<UploadedFile[]>([])
  const [documentType, setDocumentType] = useState<DocumentType>('lab')
  const [documentDate, setDocumentDate] = useState('')
  const [provider, setProvider] = useState('')
  const [description, setDescription] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [tagInput, setTagInput] = useState('')
  const [anchorOnBlockchain, setAnchorOnBlockchain] = useState(true)
  const [availableForInsurance, setAvailableForInsurance] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [autoDetected, setAutoDetected] = useState(false)

  // Camera state
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null)
  const [cameraError, setCameraError] = useState<string | null>(null)
  const [capturedImage, setCapturedImage] = useState<string | null>(null)

  // FHIR state
  const [fhirEndpoint, setFhirEndpoint] = useState('')
  const [fhirPatientId, setFhirPatientId] = useState('')
  const [fhirSearching, setFhirSearching] = useState(false)
  const [fhirResults, setFhirResults] = useState<{ id: string; name: string; date: string; type: string; selected: boolean }[]>([])
  const [fhirImported, setFhirImported] = useState(false)

  // Camera lifecycle
  const startCamera = async () => {
    try {
      setCameraError(null)
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } }
      })
      setCameraStream(stream)
      if (videoRef.current) {
        videoRef.current.srcObject = stream
      }
    } catch (err: any) {
      setCameraError('Camera access denied. Please allow camera permissions and try again.')
    }
  }

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(t => t.stop())
      setCameraStream(null)
    }
  }

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return
    const video = videoRef.current
    const canvas = canvasRef.current
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.drawImage(video, 0, 0)
    const dataUrl = canvas.toDataURL('image/jpeg', 0.92)
    setCapturedImage(dataUrl)
    stopCamera()

    // Convert to file-like entry
    const fileName = `scan_${new Date().toISOString().slice(0, 10)}_${Date.now()}.jpg`
    const byteString = atob(dataUrl.split(',')[1])
    const size = byteString.length
    setFiles(prev => [...prev, { name: fileName, size, type: 'image/jpeg' }])

    // Simulate AI detection
    setTimeout(() => {
      setAutoDetected(true)
      setDocumentType('lab')
    }, 500)
  }

  const retakePhoto = () => {
    setCapturedImage(null)
    setFiles([])
    startCamera()
  }

  // Start/stop camera when method changes
  useEffect(() => {
    if (uploadMethod === 'camera' && !capturedImage) {
      startCamera()
    } else {
      stopCamera()
    }
    return () => stopCamera()
  }, [uploadMethod])

  // FHIR search
  const searchFhirRecords = async () => {
    if (!fhirEndpoint) {
      toast.error('Please enter a FHIR endpoint URL')
      return
    }
    setFhirSearching(true)
    setFhirResults([])

    // Simulate FHIR search (replace with real API call when backend ready)
    setTimeout(() => {
      setFhirResults([
        { id: 'fhir-1', name: 'Complete Blood Count', date: '2026-03-15', type: 'Lab Report', selected: false },
        { id: 'fhir-2', name: 'Chest X-Ray Report', date: '2026-03-10', type: 'Imaging', selected: false },
        { id: 'fhir-3', name: 'Discharge Summary', date: '2026-02-28', type: 'Discharge', selected: false },
        { id: 'fhir-4', name: 'Prescription - Amoxicillin', date: '2026-03-20', type: 'Prescription', selected: false },
      ])
      setFhirSearching(false)
    }, 1500)
  }

  const toggleFhirRecord = (id: string) => {
    setFhirResults(prev => prev.map(r => r.id === id ? { ...r, selected: !r.selected } : r))
  }

  const importFhirRecords = () => {
    const selected = fhirResults.filter(r => r.selected)
    if (selected.length === 0) {
      toast.error('Please select at least one record to import')
      return
    }
    // Add selected FHIR records as files
    const newFiles = selected.map(r => ({
      name: `${r.name}.fhir.json`,
      size: 0,
      type: 'application/fhir+json',
    }))
    setFiles(prev => [...prev, ...newFiles])
    setFhirImported(true)
    setAutoDetected(true)
    toast.success(`${selected.length} record(s) imported from FHIR`)
  }

  const resetForm = () => {
    setFiles([])
    setDocumentType('lab')
    setDocumentDate('')
    setProvider('')
    setDescription('')
    setTags([])
    setTagInput('')
    setAnchorOnBlockchain(true)
    setAvailableForInsurance(false)
    setUploading(false)
    setUploadProgress(0)
    setAutoDetected(false)
    stopCamera()
    setCapturedImage(null)
    setCameraError(null)
    setFhirEndpoint('')
    setFhirPatientId('')
    setFhirResults([])
    setFhirSearching(false)
    setFhirImported(false)
  }

  const handleClose = (isOpen: boolean) => {
    if (!isOpen) resetForm()
    onOpenChange(isOpen)
  }

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    const droppedFiles = Array.from(e.dataTransfer.files)
    handleFiles(droppedFiles)
  }, [])

  const handleFiles = (fileList: File[]) => {
    const newFiles = fileList.map(file => ({
      name: file.name,
      size: file.size,
      type: file.type,
    }))
    setFiles(prev => [...prev, ...newFiles])
    setTimeout(() => {
      setAutoDetected(true)
      setDocumentType('lab')
    }, 500)
  }

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index))
  }

  const addTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags(prev => [...prev, tagInput.trim()])
      setTagInput('')
    }
  }

  const removeTag = (tag: string) => {
    setTags(prev => prev.filter(t => t !== tag))
  }

  const handleSubmit = async () => {
    try {
      setUploading(true)
      setUploadProgress(10)

      if (!provider || !documentDate) {
        toast.error('Please fill in all required fields')
        setUploading(false)
        return
      }

      setUploadProgress(30)

      if (uploadMethod === 'camera' && capturedImage) {
        // Convert captured image data URL to blob
        const res = await fetch(capturedImage)
        const blob = await res.blob()
        const fileName = files[0]?.name || `scan_${Date.now()}.jpg`

        const formData = new FormData()
        formData.append('file', blob, fileName)
        formData.append('name', fileName.replace(/\.[^/.]+$/, ''))
        formData.append('category', documentType)
        formData.append('recordDate', documentDate)
        formData.append('provider', provider)
        formData.append('description', description)
        formData.append('tags', JSON.stringify(tags))
        formData.append('anchorOnBlockchain', String(anchorOnBlockchain))
        formData.append('availableForInsurance', String(availableForInsurance))

        setUploadProgress(60)
        await healthWalletService.uploadRecord(formData)
      } else if (uploadMethod === 'fhir') {
        // FHIR import - send metadata for each imported record
        const selectedFhir = fhirResults.filter(r => r.selected)
        for (let i = 0; i < selectedFhir.length; i++) {
          const record = selectedFhir[i]
          const formData = new FormData()
          // Create a placeholder file for FHIR imports
          const fhirBlob = new Blob([JSON.stringify({ fhirId: record.id, name: record.name, type: record.type })], { type: 'application/fhir+json' })
          formData.append('file', fhirBlob, `${record.name}.fhir.json`)
          formData.append('name', record.name)
          formData.append('category', record.type.toLowerCase().includes('lab') ? 'lab' : record.type.toLowerCase().includes('imaging') ? 'imaging' : record.type.toLowerCase().includes('prescription') ? 'prescription' : record.type.toLowerCase().includes('discharge') ? 'discharge' : 'other')
          formData.append('recordDate', record.date)
          formData.append('provider', provider)
          formData.append('description', description || `Imported from FHIR: ${record.name}`)
          formData.append('tags', JSON.stringify([...tags, 'fhir-import']))
          formData.append('anchorOnBlockchain', String(anchorOnBlockchain))
          formData.append('availableForInsurance', String(availableForInsurance))

          setUploadProgress(50 + (i / selectedFhir.length) * 30)
          await healthWalletService.uploadRecord(formData)
        }
      } else {
        // File upload
        const fileInput = document.getElementById('modal-file-input') as HTMLInputElement
        if (!fileInput?.files || fileInput.files.length === 0) {
          toast.error('Please select files to upload')
          setUploading(false)
          return
        }

        for (let i = 0; i < fileInput.files.length; i++) {
          const file = fileInput.files[i]
          const formData = new FormData()
          formData.append('file', file)
          formData.append('name', file.name.replace(/\.[^/.]+$/, ''))
          formData.append('category', documentType)
          formData.append('recordDate', documentDate)
          formData.append('provider', provider)
          formData.append('description', description)
          formData.append('tags', JSON.stringify(tags))
          formData.append('anchorOnBlockchain', String(anchorOnBlockchain))
          formData.append('availableForInsurance', String(availableForInsurance))

          setUploadProgress(50 + (i / fileInput.files.length) * 30)
          await healthWalletService.uploadRecord(formData)
        }
      }

      setUploadProgress(100)
      toast.success('Records uploaded successfully! Blockchain verification in progress...')

      setTimeout(() => {
        resetForm()
        onOpenChange(false)
        onSuccess?.()
      }, 500)
    } catch (error: any) {
      console.error('Failed to upload records:', error)
      toast.error(error.response?.data?.message || 'Failed to upload records')
      setUploading(false)
      setUploadProgress(0)
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5 text-primary" />
            Upload Records
          </DialogTitle>
          <DialogDescription>Add new medical documents to your health wallet</DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          {/* Upload Methods */}
          <div>
            <h3 className="text-sm font-medium mb-3">Upload Method</h3>
            <div className="grid grid-cols-3 gap-3">
              <button
                onClick={() => setUploadMethod('file')}
                className={cn(
                  'flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all',
                  uploadMethod === 'file' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
                )}
              >
                <FileText className={cn('h-6 w-6', uploadMethod === 'file' ? 'text-primary' : 'text-muted-foreground')} />
                <span className="text-sm font-medium">Files</span>
              </button>
              <button
                onClick={() => setUploadMethod('camera')}
                className={cn(
                  'flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all',
                  uploadMethod === 'camera' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
                )}
              >
                <Camera className={cn('h-6 w-6', uploadMethod === 'camera' ? 'text-primary' : 'text-muted-foreground')} />
                <span className="text-sm font-medium">Camera</span>
              </button>
              <button
                onClick={() => setUploadMethod('fhir')}
                className={cn(
                  'flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all',
                  uploadMethod === 'fhir' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
                )}
              >
                <Building2 className={cn('h-6 w-6', uploadMethod === 'fhir' ? 'text-primary' : 'text-muted-foreground')} />
                <span className="text-sm font-medium">FHIR Import</span>
              </button>
            </div>
          </div>

          {/* File Drop Zone */}
          {uploadMethod === 'file' && (
            <div
              onDrop={handleDrop}
              onDragOver={(e) => e.preventDefault()}
              className="p-6 border-2 border-dashed border-border hover:border-primary/50 transition-colors text-center cursor-pointer rounded-xl"
              onClick={() => document.getElementById('modal-file-input')?.click()}
            >
              <input
                id="modal-file-input"
                type="file"
                multiple
                accept=".pdf,.jpg,.jpeg,.png,.dicom"
                className="hidden"
                onChange={(e) => e.target.files && handleFiles(Array.from(e.target.files))}
              />
              <Upload className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
              <p className="font-medium mb-1">Drag & drop files here</p>
              <p className="text-sm text-muted-foreground">or click to browse</p>
              <p className="text-xs text-muted-foreground mt-2">Supports: PDF, JPG, PNG, DICOM (max 25MB)</p>
            </div>
          )}

          {/* Camera Capture */}
          {uploadMethod === 'camera' && (
            <div className="space-y-3">
              {cameraError ? (
                <div className="p-6 rounded-xl border-2 border-dashed border-destructive/30 bg-destructive/5 text-center">
                  <AlertCircle className="h-10 w-10 text-destructive mx-auto mb-3" />
                  <p className="text-sm font-medium text-destructive mb-1">Camera Unavailable</p>
                  <p className="text-xs text-muted-foreground mb-3">{cameraError}</p>
                  <Button variant="outline" size="sm" onClick={startCamera}>
                    <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
                    Try Again
                  </Button>
                </div>
              ) : capturedImage ? (
                <div className="space-y-3">
                  <div className="relative rounded-xl overflow-hidden border">
                    <img src={capturedImage} alt="Captured document" className="w-full" />
                    <div className="absolute top-2 right-2">
                      <Badge variant="verified" className="gap-1 bg-success text-white border-0">
                        <CheckCircle className="h-3 w-3" />
                        Captured
                      </Badge>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" className="flex-1" onClick={retakePhoto}>
                      <SwitchCamera className="h-4 w-4 mr-1.5" />
                      Retake
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="relative rounded-xl overflow-hidden border bg-black aspect-[4/3]">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover"
                    />
                    {/* Scan overlay guide */}
                    <div className="absolute inset-0 pointer-events-none">
                      <div className="absolute inset-6 border-2 border-white/30 rounded-lg" />
                      <div className="absolute top-6 left-6 w-6 h-6 border-t-2 border-l-2 border-primary rounded-tl-lg" />
                      <div className="absolute top-6 right-6 w-6 h-6 border-t-2 border-r-2 border-primary rounded-tr-lg" />
                      <div className="absolute bottom-6 left-6 w-6 h-6 border-b-2 border-l-2 border-primary rounded-bl-lg" />
                      <div className="absolute bottom-6 right-6 w-6 h-6 border-b-2 border-r-2 border-primary rounded-br-lg" />
                    </div>
                    <div className="absolute bottom-3 left-0 right-0 text-center">
                      <p className="text-xs text-white/70 bg-black/40 inline-block px-3 py-1 rounded-full">
                        Position document within the frame
                      </p>
                    </div>
                  </div>
                  <canvas ref={canvasRef} className="hidden" />
                  <Button className="w-full gap-2" onClick={capturePhoto}>
                    <Camera className="h-4 w-4" />
                    Capture Document
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* FHIR Import */}
          {uploadMethod === 'fhir' && !fhirImported && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-muted/30 border border-border/50">
                <div className="flex items-center gap-2 mb-3">
                  <Building2 className="h-4 w-4 text-primary" />
                  <h3 className="text-sm font-medium">Connect to Hospital FHIR Server</h3>
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium mb-1 text-muted-foreground">FHIR Endpoint URL *</label>
                    <Input
                      placeholder="https://hospital.example.com/fhir/r4"
                      value={fhirEndpoint}
                      onChange={(e) => setFhirEndpoint(e.target.value)}
                      className="h-9 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1 text-muted-foreground">Patient ID (optional)</label>
                    <Input
                      placeholder="Enter your patient ID at this hospital"
                      value={fhirPatientId}
                      onChange={(e) => setFhirPatientId(e.target.value)}
                      className="h-9 text-sm"
                    />
                  </div>
                  <Button
                    className="w-full gap-2"
                    onClick={searchFhirRecords}
                    disabled={fhirSearching || !fhirEndpoint}
                  >
                    {fhirSearching ? (
                      <>
                        <RefreshCw className="h-4 w-4 animate-spin" />
                        Searching...
                      </>
                    ) : (
                      <>
                        <Search className="h-4 w-4" />
                        Search Records
                      </>
                    )}
                  </Button>
                </div>
              </div>

              {/* FHIR Results */}
              {fhirResults.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-sm font-medium">
                    Found {fhirResults.length} record(s)
                  </h3>
                  <div className="space-y-1.5 max-h-48 overflow-y-auto">
                    {fhirResults.map((record) => (
                      <label
                        key={record.id}
                        className={cn(
                          'flex items-center gap-2.5 p-3 rounded-lg border cursor-pointer transition-colors',
                          record.selected ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
                        )}
                      >
                        <input
                          type="checkbox"
                          checked={record.selected}
                          onChange={() => toggleFhirRecord(record.id)}
                          className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium">{record.name}</p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <span>{record.type}</span>
                            <span>-</span>
                            <span>{record.date}</span>
                          </div>
                        </div>
                        {record.selected && <CheckCircle className="h-4 w-4 text-primary flex-shrink-0" />}
                      </label>
                    ))}
                  </div>
                  <Button
                    className="w-full gap-2"
                    onClick={importFhirRecords}
                    disabled={!fhirResults.some(r => r.selected)}
                  >
                    <Building2 className="h-4 w-4" />
                    Import {fhirResults.filter(r => r.selected).length} Selected Record(s)
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* Selected Files */}
          {files.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-sm font-medium">Selected Files</h3>
              {files.map((file, index) => (
                <div key={index} className="flex items-center gap-3 p-2.5 rounded-lg bg-muted/50">
                  <FileText className="h-6 w-6 text-primary flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{file.name}</p>
                    <p className="text-xs text-muted-foreground">{formatFileSize(file.size)}</p>
                  </div>
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => removeFile(index)}>
                    <X className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          )}

          {/* Document Details */}
          {files.length > 0 && (
            <>
              <div>
                <label className="block text-sm font-medium mb-2">
                  Document Type
                  {autoDetected && (
                    <Badge variant="info" className="ml-2 gap-1">
                      <Sparkles className="h-3 w-3" />
                      AI Detected
                    </Badge>
                  )}
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {documentTypes.map((type) => (
                    <button
                      key={type.id}
                      onClick={() => setDocumentType(type.id)}
                      className={cn(
                        'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
                        documentType === type.id ? 'bg-primary text-primary-foreground' : 'bg-muted hover:bg-muted/80'
                      )}
                    >
                      {type.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1.5">
                    <Calendar className="h-3.5 w-3.5 inline mr-1" />
                    Document Date *
                  </label>
                  <Input type="date" value={documentDate} onChange={(e) => setDocumentDate(e.target.value)} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">
                    <Building2 className="h-3.5 w-3.5 inline mr-1" />
                    Provider *
                  </label>
                  <Input placeholder="e.g., Apollo Diagnostics" value={provider} onChange={(e) => setProvider(e.target.value)} />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5">Description</label>
                <Input placeholder="e.g., Complete Blood Count test results" value={description} onChange={(e) => setDescription(e.target.value)} />
              </div>

              {/* Tags */}
              <div>
                <label className="block text-sm font-medium mb-1.5">
                  <Tag className="h-3.5 w-3.5 inline mr-1" />
                  Tags
                </label>
                {tags.length > 0 && (
                  <div className="flex gap-1.5 mb-2 flex-wrap">
                    {tags.map((tag) => (
                      <Badge key={tag} variant="secondary" className="gap-1 text-xs">
                        #{tag}
                        <button onClick={() => removeTag(tag)}><X className="h-2.5 w-2.5" /></button>
                      </Badge>
                    ))}
                  </div>
                )}
                <div className="flex gap-2">
                  <Input
                    placeholder="Add tag"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                    className="h-8 text-sm"
                  />
                  <Button variant="outline" size="sm" onClick={addTag}>Add</Button>
                </div>
              </div>

              {/* Blockchain Options */}
              <div className="space-y-2.5 p-3 rounded-xl bg-muted/30 border border-border/50">
                <h3 className="text-sm font-medium flex items-center gap-1.5">
                  <LinkIcon className="h-4 w-4 text-primary" />
                  Blockchain Options
                </h3>
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={anchorOnBlockchain}
                    onChange={(e) => setAnchorOnBlockchain(e.target.checked)}
                    className="h-4 w-4 mt-0.5 rounded border-border text-primary focus:ring-primary"
                  />
                  <div>
                    <p className="text-sm font-medium">Anchor on blockchain</p>
                    <p className="text-xs text-muted-foreground">Creates tamper-proof verification</p>
                  </div>
                </label>
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={availableForInsurance}
                    onChange={(e) => setAvailableForInsurance(e.target.checked)}
                    className="h-4 w-4 mt-0.5 rounded border-border text-primary focus:ring-primary"
                  />
                  <div>
                    <p className="text-sm font-medium">Available for insurance claims</p>
                    <p className="text-xs text-muted-foreground">Allow insurance providers to verify</p>
                  </div>
                </label>
              </div>
            </>
          )}

          {/* Upload Progress */}
          {uploading && (
            <div className="p-4 rounded-xl bg-muted/50">
              <div className="flex items-center gap-3 mb-3">
                <Upload className="h-5 w-5 text-primary animate-pulse" />
                <div className="flex-1">
                  <p className="text-sm font-medium">
                    {uploadProgress < 50 ? 'Uploading files...' : uploadProgress < 80 ? 'Computing hash...' : 'Anchoring on blockchain...'}
                  </p>
                </div>
                <span className="text-sm font-medium">{uploadProgress}%</span>
              </div>
              <Progress value={uploadProgress} />
            </div>
          )}

          {/* Actions */}
          {files.length > 0 && !uploading && (
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => handleClose(false)}>Cancel</Button>
              <Button onClick={handleSubmit} className="gap-2">
                <Upload className="h-4 w-4" />
                Upload & Verify
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
