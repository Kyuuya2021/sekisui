declare module 'face-api.js' {
  export interface Point {
    x: number;
    y: number;
  }

  export interface Box {
    x: number;
    y: number;
    width: number;
    height: number;
  }

  export interface Detection {
    box: Box;
    score: number;
  }

  export interface FaceLandmarks68 {
    positions: Point[];
  }

  export interface WithFace<T> {
    detection: Detection;
    landmarks: T;
  }

  export class TinyFaceDetectorOptions {
    constructor();
  }

  export function loadTinyFaceDetectorModel(path: string): Promise<void>;
  export function loadFaceLandmarkModel(path: string): Promise<void>;
  export function loadFaceRecognitionModel(path: string): Promise<void>;
  
  export function detectAllFaces(
    input: HTMLVideoElement | HTMLImageElement | HTMLCanvasElement,
    options?: TinyFaceDetectorOptions
  ): Promise<Detection[]>;
  
  export function detectAllFaces(
    input: HTMLVideoElement | HTMLImageElement | HTMLCanvasElement,
    options?: TinyFaceDetectorOptions
  ): WithFace<FaceLandmarks68>[];
  
  export function detectAllFaces(
    input: HTMLVideoElement | HTMLImageElement | HTMLCanvasElement,
    options?: TinyFaceDetectorOptions
  ): {
    withFaceLandmarks(): Promise<WithFace<FaceLandmarks68>[]>;
  };
  
  export function detectSingleFace(
    input: HTMLVideoElement | HTMLImageElement | HTMLCanvasElement,
    options?: TinyFaceDetectorOptions
  ): Promise<Detection | undefined>;
  
  export function detectSingleFace(
    input: HTMLVideoElement | HTMLImageElement | HTMLCanvasElement,
    options?: TinyFaceDetectorOptions
  ): WithFace<FaceLandmarks68> | undefined;
}
