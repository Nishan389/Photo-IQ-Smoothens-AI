export interface ImageFile {
  id: string;
  file: File;
  previewUrl: string;
}

export type EditStrength = 'Light' | 'Medium' | 'High' | 'Natural';