import { useState, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  ArrowLeft,
  Upload,
  Camera,
  FileText,
  Building2,
  X,
  CheckCircle,
  Link as LinkIcon,
  Sparkles,
  Calendar,
  Tag,
} from 'lucide-react'
import { healthWalletService } from '@/services/health-wallet.service'
import { toast } from 'sonner'

type UploadMethod = 'file' | 'camera' | 'fhir'
type DocumentType = 'lab' | 'imaging' | 'prescription' | 'discharge' | 'vaccination' | 'other'

interface UploadedFile {
  name: string
  size: number
  type: string
  preview?: string
}

const documentTypes: { id: DocumentType; label: string }[] = [
  { id: 'lab', label: 'Lab Report' },
  { id: 'imaging', label: 'Imaging/Scan' },
  { id: 'prescription', label: 'Prescription' },
  { id: 'discharge', label: 'Discharge Summary' },
  { id: 'vaccination', label: 'Vaccination Record' },
  { id: 'other', label: 'Other' },
]

export default function UploadRecords() {
  const navigate = useNavigate()
  const [uploadMethod, setUploadMethod] = useState<UploadMethod>('file')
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

    // Simulate AI auto-detection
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

      // Get the actual file from the input
      const fileInput = document.getElementById('file-input') as HTMLInputElement
      if (!fileInput?.files || fileInput.files.length === 0) {
        toast.error('Please select files to upload')
        setUploading(false)
        return
      }

      // Validate required fields
      if (!provider || !documentDate) {
        toast.error('Please fill in all required fields')
        setUploading(false)
        return
      }

      setUploadProgress(30)

      // Upload each file
      for (let i = 0; i < fileInput.files.length; i++) {
        const file = fileInput.files[i]
        const formData = new FormData()

        // Add file
        formData.append('file', file)

        // Add metadata
        formData.append('name', file.name.replace(/\.[^/.]+$/, '')) // Remove extension from name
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

      setUploadProgress(100)
      toast.success('Records uploaded successfully! Blockchain verification in progress...')

      setTimeout(() => {
        navigate('/health-wallet')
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
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/health-wallet">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Upload Records</h1>
          <p className="text-muted-foreground">Add new medical documents to your health wallet</p>
        </div>
      </div>

      {/* Upload Methods */}
      <div className="card-dashboard p-6">
        <h2 className="text-lg font-semibold mb-4">Upload Method</h2>
        <div className="grid grid-cols-3 gap-4">
          <button
            onClick={() => setUploadMethod('file')}
            className={cn(
              'flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all',
              uploadMethod === 'file'
                ? 'border-primary bg-primary/5'
                : 'border-border hover:border-primary/50'
            )}
          >
            <FileText className={cn('h-8 w-8', uploadMethod === 'file' ? 'text-primary' : 'text-muted-foreground')} />
            <span className="font-medium">Files</span>
            <span className="text-xs text-muted-foreground">Upload from device</span>
          </button>
          <button
            onClick={() => setUploadMethod('camera')}
            className={cn(
              'flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all',
              uploadMethod === 'camera'
                ? 'border-primary bg-primary/5'
                : 'border-border hover:border-primary/50'
            )}
          >
            <Camera className={cn('h-8 w-8', uploadMethod === 'camera' ? 'text-primary' : 'text-muted-foreground')} />
            <span className="font-medium">Camera</span>
            <span className="text-xs text-muted-foreground">Scan document</span>
          </button>
          <button
            onClick={() => setUploadMethod('fhir')}
            className={cn(
              'flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all',
              uploadMethod === 'fhir'
                ? 'border-primary bg-primary/5'
                : 'border-border hover:border-primary/50'
            )}
          >
            <Building2 className={cn('h-8 w-8', uploadMethod === 'fhir' ? 'text-primary' : 'text-muted-foreground')} />
            <span className="font-medium">FHIR Import</span>
            <span className="text-xs text-muted-foreground">From hospital</span>
          </button>
        </div>
      </div>

      {/* Drop Zone */}
      {uploadMethod === 'file' && (
        <div
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          className="card-dashboard p-8 border-2 border-dashed border-border hover:border-primary/50 transition-colors text-center cursor-pointer"
          onClick={() => document.getElementById('file-input')?.click()}
        >
          <input
            id="file-input"
            type="file"
            multiple
            accept=".pdf,.jpg,.jpeg,.png,.dicom"
            className="hidden"
            onChange={(e) => e.target.files && handleFiles(Array.from(e.target.files))}
          />
          <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-lg font-medium mb-1">Drag & drop files here</p>
          <p className="text-sm text-muted-foreground mb-4">or click to browse</p>
          <p className="text-xs text-muted-foreground">
            Supports: PDF, JPG, PNG, DICOM (max 25MB)
          </p>
        </div>
      )}

      {/* Uploaded Files */}
      {files.length > 0 && (
        <div className="card-dashboard p-6">
          <h2 className="text-lg font-semibold mb-4">Selected Files</h2>
          <div className="space-y-3">
            {files.map((file, index) => (
              <div
                key={index}
                className="flex items-center gap-3 p-3 rounded-lg bg-muted/50"
              >
                <FileText className="h-8 w-8 text-primary" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{file.name}</p>
                  <p className="text-sm text-muted-foreground">{formatFileSize(file.size)}</p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeFile(index)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Document Details */}
      {files.length > 0 && (
        <div className="card-dashboard p-6 space-y-6">
          <h2 className="text-lg font-semibold">Document Details</h2>

          {/* Document Type */}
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
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {documentTypes.map((type) => (
                <button
                  key={type.id}
                  onClick={() => setDocumentType(type.id)}
                  className={cn(
                    'px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                    documentType === type.id
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted hover:bg-muted/80'
                  )}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          {/* Date and Provider */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                <Calendar className="h-4 w-4 inline mr-1" />
                Document Date
              </label>
              <Input
                type="date"
                value={documentDate}
                onChange={(e) => setDocumentDate(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">
                <Building2 className="h-4 w-4 inline mr-1" />
                Healthcare Provider
              </label>
              <Input
                placeholder="e.g., Apollo Diagnostics"
                value={provider}
                onChange={(e) => setProvider(e.target.value)}
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium mb-2">Description</label>
            <Input
              placeholder="e.g., Complete Blood Count test results"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm font-medium mb-2">
              <Tag className="h-4 w-4 inline mr-1" />
              Tags
            </label>
            <div className="flex gap-2 mb-2 flex-wrap">
              {tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="gap-1">
                  #{tag}
                  <button onClick={() => removeTag(tag)}>
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                placeholder="Add tag"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
              />
              <Button variant="outline" onClick={addTag}>Add</Button>
            </div>
          </div>
        </div>
      )}

      {/* Blockchain Options */}
      {files.length > 0 && (
        <div className="card-dashboard p-6 space-y-4">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <LinkIcon className="h-5 w-5 text-primary" />
            Blockchain Options
          </h2>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={anchorOnBlockchain}
              onChange={(e) => setAnchorOnBlockchain(e.target.checked)}
              className="h-5 w-5 rounded border-border text-primary focus:ring-primary"
            />
            <div>
              <p className="font-medium">Anchor document hash on blockchain</p>
              <p className="text-sm text-muted-foreground">
                Creates tamper-proof verification of your document
              </p>
            </div>
          </label>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={availableForInsurance}
              onChange={(e) => setAvailableForInsurance(e.target.checked)}
              className="h-5 w-5 rounded border-border text-primary focus:ring-primary"
            />
            <div>
              <p className="font-medium">Make available for insurance claims</p>
              <p className="text-sm text-muted-foreground">
                Allow insurance providers to verify this document
              </p>
            </div>
          </label>
        </div>
      )}

      {/* Upload Progress */}
      {uploading && (
        <div className="card-dashboard p-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 rounded-xl bg-primary/10">
              <Upload className="h-6 w-6 text-primary animate-pulse" />
            </div>
            <div className="flex-1">
              <p className="font-medium">Uploading and verifying...</p>
              <p className="text-sm text-muted-foreground">
                {uploadProgress < 50 ? 'Uploading files' : uploadProgress < 80 ? 'Computing hash' : 'Anchoring on blockchain'}
              </p>
            </div>
            <span className="text-sm font-medium">{uploadProgress}%</span>
          </div>
          <Progress value={uploadProgress} />
        </div>
      )}

      {/* Actions */}
      {files.length > 0 && !uploading && (
        <div className="flex justify-end gap-4">
          <Button variant="outline" asChild>
            <Link to="/health-wallet">Cancel</Link>
          </Button>
          <Button onClick={handleSubmit} className="gap-2">
            <Upload className="h-4 w-4" />
            Upload & Verify
          </Button>
        </div>
      )}
    </div>
  )
}
