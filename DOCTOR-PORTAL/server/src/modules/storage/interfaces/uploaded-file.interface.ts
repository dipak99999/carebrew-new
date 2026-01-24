export interface UploadedFile {
  filename: string;
  originalName: string;
  path: string;
  url: string;
  size: number;
  mimeType: string;
}

export interface FileUploadResponse {
  success: boolean;
  message: string;
  file?: UploadedFile;
  error?: string;
}

export interface MultipleFileUploadResponse {
  success: boolean;
  message: string;
  files?: UploadedFile[];
  error?: string;
}

export interface FileDeleteResponse {
  success: boolean;
  message: string;
  error?: string;
}

export enum FileCategory {
  AVATAR = 'avatars',
  CREDENTIAL = 'credentials',
  RECORD = 'records',
  OTHER = 'others',
}
