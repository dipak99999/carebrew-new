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

const patients = [
  { id: 'PAT-001', name: 'John Smith' },
  { id: 'PAT-002', name: 'Maria Garcia' },
  { id: 'PAT-003', name: 'Ahmed Hassan' },
  { id: 'PAT-004', name: 'Sophie Mueller' },
  { id: 'PAT-005', name: 'Raj Patel' },
]

const recordTypes = [
  'Medical History',
  'Lab Results',
  'Imaging Records',
  'Surgical Records',
  'Prescription History',
  'Discharge Summary',
  'Progress Notes',
  'Consultation Notes',
]

const mockUploadedFiles = [
  { name: 'medical_history.pdf', size: '2.4 MB', type: 'application/pdf', status: 'completed' },
  { name: 'lab_results_2024.pdf', size: '1.2 MB', type: 'application/pdf', status: 'uploading', progress: 65 },
  { name: 'xray_chest.dcm', size: '15.8 MB', type: 'image/dicom', status: 'pending' },
]

export default function UploadRecords() {
  const navigate = useNavigate()
  const [files, setFiles] = useState(mockUploadedFiles)
  const [dragActive, setDragActive] = useState(false)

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
    // Handle file drop
  }

  const removeFile = (fileName: string) => {
    setFiles(files.filter((f) => f.name !== fileName))
  }

  const getFileIcon = (type: string) => {
    if (type.includes('image')) return <Image className="h-5 w-5 text-info" />
    if (type.includes('pdf')) return <FileText className="h-5 w-5 text-destructive" />
    return <File className="h-5 w-5 text-muted-foreground" />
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
          {/* Patient Selection */}
          <Card>
            <CardHeader>
              <CardTitle>Patient Information</CardTitle>
              <CardDescription>Select the patient for these records</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Patient</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select patient" />
                    </SelectTrigger>
                    <SelectContent>
                      {patients.map((patient) => (
                        <SelectItem key={patient.id} value={patient.id}>
                          {patient.name} ({patient.id})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Record Type</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select record type" />
                    </SelectTrigger>
                    <SelectContent>
                      {recordTypes.map((type) => (
                        <SelectItem key={type} value={type.toLowerCase().replace(' ', '_')}>
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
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
                <Button variant="outline">
                  <Upload className="h-4 w-4 mr-2" />
                  Choose Files
                </Button>
              </div>

              {/* Uploaded Files List */}
              {files.length > 0 && (
                <div className="space-y-3">
                  <p className="font-medium">Uploaded Files</p>
                  {files.map((file) => (
                    <div
                      key={file.name}
                      className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg"
                    >
                      {getFileIcon(file.type)}
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{file.name}</p>
                        <p className="text-xs text-muted-foreground">{file.size}</p>
                        {file.status === 'uploading' && file.progress && (
                          <Progress value={file.progress} className="h-1 mt-2" />
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        {file.status === 'completed' && (
                          <CheckCircle className="h-5 w-5 text-success" />
                        )}
                        {file.status === 'uploading' && (
                          <Badge variant="secondary">{file.progress}%</Badge>
                        )}
                        {file.status === 'pending' && (
                          <Badge variant="outline">Pending</Badge>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => removeFile(file.name)}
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
                <Label>Notes</Label>
                <Textarea
                  placeholder="Add any relevant notes about these records..."
                  rows={3}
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
            <Button className="w-full">
              <Upload className="h-4 w-4 mr-2" />
              Upload Records
            </Button>
            <Button variant="outline" className="w-full">
              Save as Draft
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
