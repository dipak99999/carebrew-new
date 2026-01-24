import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Upload,
  File,
  FileText,
  Image,
  X,
  CheckCircle,
  AlertCircle,
  Loader2,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useUploadDocument } from '@/hooks/useRecords'
import { toast } from 'sonner'

const recordTypes = [
  'medical_records',
  'lab_results',
  'imaging',
  'prescriptions',
  'discharge_summary',
  'progress_notes',
  'consultation_notes',
  'insurance_documents',
  'consent_forms',
  'other',
]

interface UploadedFile {
  file: File
  name: string
  size: string
  type: string
  status: 'pending' | 'uploading' | 'completed' | 'error'
  progress?: number
  error?: string
}

export default function UploadRecords() {
  const navigate = useNavigate()
  const [files, setFiles] = useState<UploadedFile[]>([])
  const [dragActive, setDragActive] = useState(false)
  const [category, setCategory] = useState('')
  const [description, setDescription] = useState('')
  const [entityType, setEntityType] = useState('')
  const [entityId, setEntityId] = useState('')
  const [accessLevel, setAccessLevel] = useState<'public' | 'internal' | 'restricted' | 'confidential'>('internal')

  const uploadMutation = useUploadDocument()

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files)
    }
  }

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(e.target.files)
    }
  }

  const handleFiles = (fileList: FileList) => {
    const newFiles: UploadedFile[] = Array.from(fileList).map((file) => ({
      file,
      name: file.name,
      size: formatBytes(file.size),
      type: file.type,
      status: 'pending' as const,
    }))
    setFiles((prev) => [...prev, ...newFiles])
  }

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
  }

  const removeFile = (fileName: string) => {
    setFiles(files.filter((f) => f.name !== fileName))
  }

  const getFileIcon = (type: string) => {
    if (type.includes('image')) return <Image className="h-5 w-5 text-info" />
    if (type.includes('pdf')) return <FileText className="h-5 w-5 text-destructive" />
    return <File className="h-5 w-5 text-muted-foreground" />
  }

  const handleUpload = async () => {
    if (files.length === 0) {
      toast.error('Please select at least one file to upload')
      return
    }

    if (!category) {
      toast.error('Please select a record type')
      return
    }

    // Upload each file
    for (const fileItem of files) {
      if (fileItem.status === 'completed') continue

      try {
        // Update status to uploading
        setFiles((prev) =>
          prev.map((f) =>
            f.name === fileItem.name ? { ...f, status: 'uploading' as const, progress: 0 } : f
          )
        )

        const formData = new FormData()
        formData.append('file', fileItem.file)
        formData.append('category', category)
        if (description) formData.append('description', description)
        if (entityType) formData.append('entityType', entityType)
        if (entityId) formData.append('entityId', entityId)
        formData.append('accessLevel', accessLevel)
        formData.append('isPublic', accessLevel === 'public' ? 'true' : 'false')

        await uploadMutation.mutateAsync(formData)

        // Update status to completed
        setFiles((prev) =>
          prev.map((f) =>
            f.name === fileItem.name ? { ...f, status: 'completed' as const, progress: 100 } : f
          )
        )
      } catch (error: any) {
        // Update status to error
        setFiles((prev) =>
          prev.map((f) =>
            f.name === fileItem.name
              ? { ...f, status: 'error' as const, error: error.message }
              : f
          )
        )
      }
    }

    // Check if all uploads completed
    const allCompleted = files.every((f) => f.status === 'completed')
    if (allCompleted) {
      toast.success('All files uploaded successfully')
      // Reset form
      setFiles([])
      setCategory('')
      setDescription('')
      setEntityType('')
      setEntityId('')
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Upload Medical Records</h1>
          <p className="text-muted-foreground">Upload and manage patient medical records</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Upload Area */}
        <div className="lg:col-span-2 space-y-6">
          {/* Document Information */}
          <Card>
            <CardHeader>
              <CardTitle>Document Information</CardTitle>
              <CardDescription>Provide details about the documents</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Category *</Label>
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {recordTypes.map((type) => (
                        <SelectItem key={type} value={type}>
                          {type.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Access Level *</Label>
                  <Select value={accessLevel} onValueChange={(v: any) => setAccessLevel(v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select access level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="public">Public</SelectItem>
                      <SelectItem value="internal">Internal</SelectItem>
                      <SelectItem value="restricted">Restricted</SelectItem>
                      <SelectItem value="confidential">Confidential</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Entity Type (Optional)</Label>
                  <Input
                    placeholder="e.g., patient, treatment, appointment"
                    value={entityType}
                    onChange={(e) => setEntityType(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Entity ID (Optional)</Label>
                  <Input
                    placeholder="e.g., PAT-001, TREAT-123"
                    value={entityId}
                    onChange={(e) => setEntityId(e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* File Upload */}
          <Card>
            <CardHeader>
              <CardTitle>Upload Files</CardTitle>
              <CardDescription>
                Supported formats: PDF, DICOM, JPEG, PNG (Max 50MB per file)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Drop Zone */}
              <div
                className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                  dragActive
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-primary/50'
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <Upload className="h-10 w-10 mx-auto text-muted-foreground mb-4" />
                <p className="text-lg font-medium mb-2">
                  Drag & drop files here
                </p>
                <p className="text-sm text-muted-foreground mb-4">
                  or click to browse from your computer
                </p>
                <Input
                  id="file-upload"
                  type="file"
                  multiple
                  className="hidden"
                  onChange={handleFileInput}
                  accept=".pdf,.jpg,.jpeg,.png,.dcm,.tiff"
                />
                <Button
                  variant="outline"
                  onClick={() => document.getElementById('file-upload')?.click()}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Choose Files
                </Button>
              </div>

              {/* Uploaded Files List */}
              {files.length > 0 && (
                <div className="space-y-3">
                  <p className="font-medium">Selected Files ({files.length})</p>
                  {files.map((fileItem) => (
                    <div
                      key={fileItem.name}
                      className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg"
                    >
                      {getFileIcon(fileItem.type)}
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{fileItem.name}</p>
                        <p className="text-xs text-muted-foreground">{fileItem.size}</p>
                        {fileItem.status === 'uploading' && fileItem.progress !== undefined && (
                          <Progress value={fileItem.progress} className="h-1 mt-2" />
                        )}
                        {fileItem.status === 'error' && fileItem.error && (
                          <p className="text-xs text-destructive mt-1">{fileItem.error}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        {fileItem.status === 'completed' && (
                          <CheckCircle className="h-5 w-5 text-success" />
                        )}
                        {fileItem.status === 'uploading' && (
                          <Loader2 className="h-5 w-5 animate-spin text-primary" />
                        )}
                        {fileItem.status === 'error' && (
                          <AlertCircle className="h-5 w-5 text-destructive" />
                        )}
                        {fileItem.status === 'pending' && (
                          <Badge variant="outline">Pending</Badge>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => removeFile(fileItem.name)}
                          disabled={fileItem.status === 'uploading'}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Additional Information */}
          <Card>
            <CardHeader>
              <CardTitle>Additional Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Source Institution</Label>
                  <Input placeholder="e.g., Memorial Hospital" />
                </div>
                <div className="space-y-2">
                  <Label>Record Date</Label>
                  <Input type="date" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  placeholder="Add any relevant notes about these records..."
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Upload Guidelines */}
          <Card>
            <CardHeader>
              <CardTitle>Upload Guidelines</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-success mt-0.5" />
                <div>
                  <p className="font-medium">Supported Formats</p>
                  <p className="text-sm text-muted-foreground">
                    PDF, DICOM, JPEG, PNG, TIFF
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-success mt-0.5" />
                <div>
                  <p className="font-medium">Maximum File Size</p>
                  <p className="text-sm text-muted-foreground">50MB per file</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-success mt-0.5" />
                <div>
                  <p className="font-medium">HIPAA Compliant</p>
                  <p className="text-sm text-muted-foreground">
                    All uploads are encrypted and secure
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-warning mt-0.5" />
                <div>
                  <p className="font-medium">Remove PHI from Filenames</p>
                  <p className="text-sm text-muted-foreground">
                    Do not include patient names in file names
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* FHIR Import */}
          <Card>
            <CardHeader>
              <CardTitle>FHIR Import</CardTitle>
              <CardDescription>Import records via FHIR integration</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full" onClick={() => navigate('/records/fhir')}>
                Configure FHIR Import
              </Button>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex flex-col gap-2">
            <Button
              className="w-full"
              onClick={handleUpload}
              disabled={uploadMutation.isPending || files.length === 0 || !category}
            >
              {uploadMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Records
                </>
              )}
            </Button>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => {
                setFiles([])
                setCategory('')
                setDescription('')
                setEntityType('')
                setEntityId('')
              }}
              disabled={uploadMutation.isPending}
            >
              Clear Form
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
