export interface ImageData {
  file: File;
  url: string;
  canvas?: HTMLCanvasElement;
  ctx?: CanvasRenderingContext2D;
  width: number;
  height: number;
}

export interface WatermarkResult {
  originalImage: string;
  watermarkedImage: string;
  message: string;
  timestamp: Date;
  fileSize: number;
  dimensions: {
    width: number;
    height: number;
  };
}

export interface DetectionResult {
  success: boolean;
  extractedMessage: string;
  confidence: number;
  timestamp: Date;
  imageInfo: {
    width: number;
    height: number;
    fileSize: number;
  };
}

export interface ProcessingStats {
  totalProcessed: number;
  successfulEmbeds: number;
  successfulExtractions: number;
  averageProcessingTime: number;
}