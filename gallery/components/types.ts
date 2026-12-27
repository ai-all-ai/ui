// Shapes shared by UiGallery and its sub-components (the listing and results from the gallery API).
export interface GalleryFile {
  name: string;
  size: number;
  source?: string;
  licence?: string;
  rights?: string;
  c2pa?: string;
  aiStatus?: string;
}
export interface GalleryFolder {
  folder: string;
  files: GalleryFile[];
}
export interface GalleryMeasure {
  size: number;
  w: number;
  h: number;
}
export interface GalleryResult {
  action: string;
  folder: string;
  name: string;
  out?: string;
  before?: GalleryMeasure;
  after?: GalleryMeasure;
  error?: string;
}
export type GalleryAction = 'trim' | 'bg' | 'optimize';
export const galleryKey = (folder: string, name: string) => `${folder}/${name}`;
export const galleryEnc = (folder: string) => folder.split('/').map(encodeURIComponent).join('/');
/** Preview URL of a processed result: <source folder>/_processed/<action>/<rest of the folder>/<file>. */
export const processedUrl = (action: string, folder: string, file: string) =>
  `/ds-files/${[folder.split('/')[0], '_processed', action, ...folder.split('/').slice(1), file].map(encodeURIComponent).join('/')}`;
export const galleryKb = (bytes: number) =>
  bytes > 1048576
    ? `${(bytes / 1048576).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;
