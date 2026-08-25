/**
 * Simulated YOLO Detection Engine
 * Implements the typed CrowdDetector interface with realistic pedestrian tracking & bounding boxes.
 * Pluggable for real YOLOv8 / ByteTrack WebSocket/WASM backends.
 */

import { CrowdDetector, Detection } from '../types/detection';

interface SimulatedTrack {
  id: number;
  x: number; // 0 to 1 normalized
  y: number; // 0 to 1 normalized
  vx: number;
  vy: number;
  width: number;
  height: number;
  confidence: number;
}

export class SimulatedCrowdDetector implements CrowdDetector {
  private tracks: SimulatedTrack[] = [];
  private lastUpdate: number = Date.now();
  private targetCount: number = 24;

  constructor(initialCount: number = 24) {
    this.targetCount = initialCount;
    this.seedTracks(initialCount);
  }

  public setTargetCount(count: number): void {
    this.targetCount = Math.max(2, Math.min(count, 80)); // Limit visual boxes to a clean rendered amount (e.g. 2-80)
    if (this.tracks.length < this.targetCount) {
      for (let i = this.tracks.length; i < this.targetCount; i++) {
        this.tracks.push(this.createTrack(i + 1));
      }
    } else if (this.tracks.length > this.targetCount) {
      this.tracks = this.tracks.slice(0, this.targetCount);
    }
  }

  private createTrack(id: number): SimulatedTrack {
    const x = 0.08 + Math.random() * 0.84;
    const y = 0.15 + Math.random() * 0.70;
    // Perspective scale: people closer to the bottom (y close to 1) appear larger
    const perspective = 0.08 + y * 0.12;
    const width = perspective * 0.55;
    const height = perspective * 1.3;

    return {
      id,
      x,
      y,
      vx: (Math.random() - 0.5) * 0.03,
      vy: (Math.random() - 0.5) * 0.02,
      width,
      height,
      confidence: 0.80 + Math.random() * 0.19,
    };
  }

  private seedTracks(count: number): void {
    this.tracks = [];
    for (let i = 0; i < count; i++) {
      this.tracks.push(this.createTrack(i + 1));
    }
  }

  public async detectFrame(el: HTMLVideoElement | HTMLCanvasElement): Promise<Detection[]> {
    const now = Date.now();
    const dt = Math.min((now - this.lastUpdate) / 1000, 0.1);
    this.lastUpdate = now;

    const width = el instanceof HTMLVideoElement ? (el.videoWidth || 640) : el.width;
    const height = el instanceof HTMLVideoElement ? (el.videoHeight || 480) : el.height;

    // Update positions
    this.tracks.forEach((track) => {
      track.x += track.vx * dt;
      track.y += track.vy * dt;

      // Bounce/turn around boundaries
      if (track.x < 0.05) { track.x = 0.05; track.vx = Math.abs(track.vx); }
      if (track.x > 0.90) { track.x = 0.90; track.vx = -Math.abs(track.vx); }
      if (track.y < 0.15) { track.y = 0.15; track.vy = Math.abs(track.vy); }
      if (track.y > 0.85) { track.y = 0.85; track.vy = -Math.abs(track.vy); }

      // Adjust height/width for depth perspective
      const perspective = 0.08 + track.y * 0.12;
      track.width = perspective * 0.55;
      track.height = perspective * 1.3;
    });

    return this.tracks.map((t) => ({
      id: `trk-${t.id}`,
      trackId: t.id,
      label: 'person',
      confidence: Number(t.confidence.toFixed(2)),
      box: {
        x: t.x * width,
        y: t.y * height,
        width: t.width * width,
        height: t.height * height,
      },
    }));
  }
}

/**
 * Utility to draw bounding boxes and YOLO labels on a canvas overlay
 */
export function drawDetections(
  ctx: CanvasRenderingContext2D,
  detections: Detection[],
  width: number,
  height: number,
  riskLevel: string = 'NORMAL'
): void {
  ctx.clearRect(0, 0, width, height);

  let primaryColor = '#10b981'; // Green
  let fillColor = 'rgba(16, 185, 129, 0.12)';
  if (riskLevel === 'CRITICAL') {
    primaryColor = '#ef4444'; // Red
    fillColor = 'rgba(239, 68, 68, 0.18)';
  } else if (riskLevel === 'HIGH') {
    primaryColor = '#f97316'; // Orange
    fillColor = 'rgba(249, 115, 22, 0.15)';
  } else if (riskLevel === 'MODERATE') {
    primaryColor = '#f59e0b'; // Amber
    fillColor = 'rgba(245, 158, 11, 0.12)';
  }

  detections.forEach((det) => {
    const { x, y, width: bw, height: bh } = det.box;

    // Bounding Box
    ctx.strokeStyle = primaryColor;
    ctx.lineWidth = 2;
    ctx.fillStyle = fillColor;

    // Corner brackets styling for a tactical HUD aesthetic
    const corner = Math.min(bw, bh) * 0.25;

    ctx.strokeRect(x, y, bw, bh);
    ctx.fillRect(x, y, bw, bh);

    // Corner highlights
    ctx.lineWidth = 3;
    ctx.beginPath();
    // Top-left
    ctx.moveTo(x, y + corner); ctx.lineTo(x, y); ctx.lineTo(x + corner, y);
    // Top-right
    ctx.moveTo(x + bw - corner, y); ctx.lineTo(x + bw, y); ctx.lineTo(x + bw, y + corner);
    // Bottom-left
    ctx.moveTo(x, y + bh - corner); ctx.lineTo(x, y + bh); ctx.lineTo(x + corner, y + bh);
    // Bottom-right
    ctx.moveTo(x + bw - corner, y + bh); ctx.lineTo(x + bw, y + bh); ctx.lineTo(x + bw, y + bh - corner);
    ctx.stroke();

    // Label tag
    const labelText = `ID #${det.trackId ?? 1} · ${(det.confidence * 100).toFixed(0)}%`;
    ctx.font = '600 10px JetBrains Mono, monospace';
    const textWidth = ctx.measureText(labelText).width;

    ctx.fillStyle = primaryColor;
    ctx.fillRect(x, Math.max(0, y - 16), textWidth + 8, 16);

    ctx.fillStyle = '#000000';
    ctx.fillText(labelText, x + 4, Math.max(12, y - 4));
  });
}

