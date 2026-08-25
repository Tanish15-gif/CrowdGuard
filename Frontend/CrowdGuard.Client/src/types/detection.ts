/**
 * YOLO Detection Contracts
 * Pluggable interface for computer vision backends (simulated or real YOLOv8/OpenCV+ByteTrack)
 */

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Detection {
  id: string;
  box: BoundingBox;
  confidence: number;
  label: string; // e.g. "person"
  trackId?: number;
  speed?: number;
  color?: string;
}

export interface CrowdDetector {
  detectFrame(el: HTMLVideoElement | HTMLCanvasElement): Promise<Detection[]>;
}

