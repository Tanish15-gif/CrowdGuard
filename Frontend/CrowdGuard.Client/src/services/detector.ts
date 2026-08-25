/**
 * Real-Time Object Detection Engine (COCO-SSD / TensorFlow.js)
 * Performs real-time pedestrian & person detection in the browser from video / webcam elements.
 */

import * as cocoSsd from "@tensorflow-models/coco-ssd";
import "@tensorflow/tfjs";
import { CrowdDetector, Detection } from "../types/detection";

let cocoModelPromise: Promise<cocoSsd.ObjectDetection> | null = null;

export async function getOrLoadCocoModel(): Promise<cocoSsd.ObjectDetection> {
  if (!cocoModelPromise) {
    cocoModelPromise = cocoSsd.load({ base: "mobilenet_v2" });
  }
  return cocoModelPromise;
}

/**
 * Real-time In-Browser AI Detector using TensorFlow.js COCO-SSD
 */
export class RealtimeBrowserDetector implements CrowdDetector {
  private model: cocoSsd.ObjectDetection | null = null;
  private isLoading: boolean = false;
  private lastDetectTime: number = 0;
  private cachedDetections: Detection[] = [];

  constructor() {
    this.initModel();
  }

  private async initModel() {
    if (this.model || this.isLoading) return;
    this.isLoading = true;
    try {
      this.model = await getOrLoadCocoModel();
    } catch (err) {
      console.warn("Failed to load in-browser COCO-SSD model:", err);
    } finally {
      this.isLoading = false;
    }
  }

  public async detectFrame(
    videoEl: HTMLVideoElement | HTMLCanvasElement,
  ): Promise<Detection[]> {
    if (!this.model) {
      await this.initModel();
      if (!this.model) return [];
    }

    if (videoEl instanceof HTMLVideoElement) {
      if (
        videoEl.readyState < 2 ||
        videoEl.videoWidth === 0 ||
        videoEl.videoHeight === 0
      ) {
        return this.cachedDetections;
      }
    }

    const now = performance.now();
    // Throttle inference slightly to ~15-20 FPS for optimal performance without UI stutter
    if (now - this.lastDetectTime < 50 && this.cachedDetections.length > 0) {
      return this.cachedDetections;
    }
    this.lastDetectTime = now;

    try {
      const predictions = await this.model.detect(videoEl);
      // Filter strictly for 'person' class with confidence >= 0.30
      const personPredictions = predictions.filter(
        (p) => p.class === "person" && p.score >= 0.3,
      );

      this.cachedDetections = personPredictions.map((p, idx) => ({
        id: `person-${idx + 1}`,
        trackId: idx + 1,
        label: "person",
        confidence: Number(p.score.toFixed(2)),
        box: {
          x: p.bbox[0],
          y: p.bbox[1],
          width: p.bbox[2],
          height: p.bbox[3],
        },
      }));

      return this.cachedDetections;
    } catch (e) {
      console.warn("Inference error in browser detector:", e);
      return this.cachedDetections;
    }
  }
}

/**
 * Synthetic Concourse Flow Simulation (for AI Sim mode only)
 */
interface SimulatedTrack {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  confidence: number;
}

export class SimulatedCrowdDetector implements CrowdDetector {
  private tracks: SimulatedTrack[] = [];
  private lastUpdate: number = Date.now();
  private targetCount: number = 15;

  constructor(initialCount: number = 15) {
    this.targetCount = initialCount;
    this.seedTracks(initialCount);
  }

  public setTargetCount(count: number): void {
    this.targetCount = Math.max(2, Math.min(count, 80));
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
    const y = 0.15 + Math.random() * 0.7;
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
      confidence: 0.8 + Math.random() * 0.19,
    };
  }

  private seedTracks(count: number): void {
    this.tracks = [];
    for (let i = 0; i < count; i++) {
      this.tracks.push(this.createTrack(i + 1));
    }
  }

  public async detectFrame(
    el: HTMLVideoElement | HTMLCanvasElement,
  ): Promise<Detection[]> {
    const now = Date.now();
    const dt = Math.min((now - this.lastUpdate) / 1000, 0.1);
    this.lastUpdate = now;

    const width =
      el instanceof HTMLVideoElement ? el.videoWidth || 640 : el.width;
    const height =
      el instanceof HTMLVideoElement ? el.videoHeight || 480 : el.height;

    this.tracks.forEach((track) => {
      track.x += track.vx * dt;
      track.y += track.vy * dt;

      if (track.x < 0.05) {
        track.x = 0.05;
        track.vx = Math.abs(track.vx);
      }
      if (track.x > 0.9) {
        track.x = 0.9;
        track.vx = -Math.abs(track.vx);
      }
      if (track.y < 0.15) {
        track.y = 0.15;
        track.vy = Math.abs(track.vy);
      }
      if (track.y > 0.85) {
        track.y = 0.85;
        track.vy = -Math.abs(track.vy);
      }

      const perspective = 0.08 + track.y * 0.12;
      track.width = perspective * 0.55;
      track.height = perspective * 1.3;
    });

    return this.tracks.map((t) => ({
      id: `sim-${t.id}`,
      trackId: t.id,
      label: "person",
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
 * Tactical HUD Bounding Box Drawing Function
 */
export function drawDetections(
  ctx: CanvasRenderingContext2D,
  detections: Detection[],
  width: number,
  height: number,
  riskLevel: string = "NORMAL",
  renderScale: { scaleX: number; scaleY: number } = { scaleX: 1, scaleY: 1 },
): void {
  ctx.clearRect(0, 0, width, height);

  let primaryColor = "#10b981"; // Green
  let fillColor = "rgba(16, 185, 129, 0.14)";
  if (riskLevel === "CRITICAL") {
    primaryColor = "#ef4444"; // Red
    fillColor = "rgba(239, 68, 68, 0.20)";
  } else if (riskLevel === "HIGH") {
    primaryColor = "#f97316"; // Orange
    fillColor = "rgba(249, 115, 22, 0.16)";
  } else if (riskLevel === "MODERATE") {
    primaryColor = "#f59e0b"; // Amber
    fillColor = "rgba(245, 158, 11, 0.14)";
  }

  detections.forEach((det) => {
    const x = det.box.x * renderScale.scaleX;
    const y = det.box.y * renderScale.scaleY;
    const bw = det.box.width * renderScale.scaleX;
    const bh = det.box.height * renderScale.scaleY;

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
    ctx.moveTo(x, y + corner);
    ctx.lineTo(x, y);
    ctx.lineTo(x + corner, y);
    // Top-right
    ctx.moveTo(x + bw - corner, y);
    ctx.lineTo(x + bw, y);
    ctx.lineTo(x + bw, y + corner);
    // Bottom-left
    ctx.moveTo(x, y + bh - corner);
    ctx.lineTo(x, y + bh);
    ctx.lineTo(x + corner, y + bh);
    // Bottom-right
    ctx.moveTo(x + bw - corner, y + bh);
    ctx.lineTo(x + bw, y + bh);
    ctx.lineTo(x + bw, y + corner);
    ctx.stroke();

    // Label tag
    const labelText = `PERSON #${det.trackId ?? 1} · ${(det.confidence * 100).toFixed(0)}%`;
    ctx.font = "700 11px JetBrains Mono, monospace";
    const textWidth = ctx.measureText(labelText).width;

    ctx.fillStyle = primaryColor;
    ctx.fillRect(x, Math.max(0, y - 18), textWidth + 10, 18);

    ctx.fillStyle = "#000000";
    ctx.fillText(labelText, x + 5, Math.max(13, y - 5));
  });
}

/**
 * Architectural CAD Digital Twin Blueprint Engine
 * Recreates the exact physical environment of the CCTV video (Manchester Metrolink Tram Concourse)
 * with tactical CAD schematics, tram rails, building perimeters, camera FOV cone, and live pedestrian particles.
 */
export interface BlueprintParticle {
  id: number;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  speed: number;
  history: { x: number; y: number }[];
  size: number;
}

export class ConcourseBlueprintEngine {
  private particles: BlueprintParticle[] = [];
  private lastTime: number = performance.now();
  private scanAngle: number = 0;

  constructor() {
    this.initParticles(12);
  }

  public syncParticleCount(targetCount: number, width: number, height: number) {
    const count = Math.max(0, Math.min(targetCount, 80));
    while (this.particles.length < count) {
      this.particles.push(
        this.spawnParticle(this.particles.length + 1, width, height),
      );
    }
    while (this.particles.length > count) {
      this.particles.pop();
    }
  }

  private spawnParticle(
    id: number,
    width: number,
    height: number,
  ): BlueprintParticle {
    const concourseMinX = width * 0.35;
    const concourseMaxX = width * 0.88;
    const concourseMinY = height * 0.28;
    const concourseMaxY = height * 0.86;

    const x = concourseMinX + Math.random() * (concourseMaxX - concourseMinX);
    const y = concourseMinY + Math.random() * (concourseMaxY - concourseMinY);

    return {
      id,
      x,
      y,
      targetX: concourseMinX + Math.random() * (concourseMaxX - concourseMinX),
      targetY: concourseMinY + Math.random() * (concourseMaxY - concourseMinY),
      speed: 0.25 + Math.random() * 0.45,
      history: [],
      size: 3 + Math.random() * 2,
    };
  }

  private initParticles(count: number) {
    this.particles = [];
    for (let i = 0; i < count; i++) {
      this.particles.push(this.spawnParticle(i + 1, 640, 360));
    }
  }

  public render(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    crowdCount: number,
    density: number,
    riskLevel: string = "NORMAL",
  ) {
    const now = performance.now();
    const dt = Math.min((now - this.lastTime) / 1000, 0.1);
    this.lastTime = now;
    this.scanAngle = (this.scanAngle + dt * 1.2) % (Math.PI * 2);

    this.syncParticleCount(crowdCount, width, height);

    // 1. Blueprint Deep Navy CAD Background
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, "#020b18");
    bgGrad.addColorStop(0.5, "#05162c");
    bgGrad.addColorStop(1, "#020b18");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // 2. Blueprint Architectural Grid
    ctx.lineWidth = 1;
    const gridSize = 28;
    ctx.strokeStyle = "rgba(0, 240, 255, 0.07)";
    for (let x = 0; x <= width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y <= height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Grid intersections dot markers
    ctx.fillStyle = "rgba(0, 240, 255, 0.22)";
    for (let x = gridSize * 2; x < width; x += gridSize * 2) {
      for (let y = gridSize * 2; y < height; y += gridSize * 2) {
        ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
      }
    }

    // 3. PHYSICAL SCENE ZONE: Left Metrolink Tramway & Tram Carriage
    const tramTrackX = width * 0.18;
    const tramWidth = width * 0.16;

    // Track corridor shading
    ctx.fillStyle = "rgba(234, 179, 8, 0.04)";
    ctx.fillRect(0, 0, tramTrackX + tramWidth * 0.4, height);

    // Tram rails (Parallel dual steel rails)
    ctx.strokeStyle = "rgba(234, 179, 8, 0.45)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(width * 0.05, 0);
    ctx.lineTo(width * 0.05, height);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(width * 0.15, 0);
    ctx.lineTo(width * 0.15, height);
    ctx.stroke();

    // Railway sleepers / ties
    ctx.strokeStyle = "rgba(234, 179, 8, 0.2)";
    ctx.lineWidth = 1;
    for (let y = 10; y < height; y += 22) {
      ctx.beginPath();
      ctx.moveTo(width * 0.03, y);
      ctx.lineTo(width * 0.17, y);
      ctx.stroke();
    }

    // Metrolink Tram Carriage (Parked at platform)
    ctx.fillStyle = "rgba(234, 179, 8, 0.12)";
    ctx.strokeStyle = "rgba(234, 179, 8, 0.85)";
    ctx.lineWidth = 2;
    const tramY = height * 0.15;
    const tramH = height * 0.72;
    ctx.strokeRect(width * 0.04, tramY, width * 0.13, tramH);
    ctx.fillRect(width * 0.04, tramY, width * 0.13, tramH);

    // Tram Cab & Doors
    ctx.fillStyle = "rgba(255, 255, 255, 0.1)";
    ctx.fillRect(width * 0.05, tramY + 15, width * 0.11, 24);
    ctx.fillRect(width * 0.05, tramY + tramH * 0.38, width * 0.11, 36);
    ctx.fillRect(width * 0.05, tramY + tramH * 0.72, width * 0.11, 36);

    // Tram Label
    ctx.font = "700 10px JetBrains Mono, monospace";
    ctx.fillStyle = "#facc15";
    ctx.fillText("METROLINK #3116", width * 0.05, tramY + tramH * 0.3);
    ctx.font = "600 9px JetBrains Mono, monospace";
    ctx.fillStyle = "rgba(250, 204, 21, 0.7)";
    ctx.fillText("[TRAMWAY TRACK 1]", width * 0.05, tramY + tramH * 0.34);

    // 4. PLATFORM SAFETY BOUNDARY & BLACK IRON RAILINGS
    const platformEdgeX = width * 0.22;
    ctx.strokeStyle = "rgba(239, 68, 68, 0.6)";
    ctx.setLineDash([6, 4]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(platformEdgeX, 0);
    ctx.lineTo(platformEdgeX, height);
    ctx.stroke();
    ctx.setLineDash([]); // Reset dash

    // Iron Railing Stanchions
    ctx.fillStyle = "#94a3b8";
    for (let y = height * 0.3; y < height * 0.85; y += 35) {
      ctx.beginPath();
      ctx.arc(platformEdgeX + 12, y, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = "rgba(148, 163, 184, 0.6)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(platformEdgeX + 12, height * 0.3);
    ctx.lineTo(platformEdgeX + 12, height * 0.85);
    ctx.stroke();

    // 5. NORTH PERIMETER RETAIL & BUILDING FOOTPRINT (Uniqlo / Storefronts)
    const buildingY = height * 0.22;
    ctx.fillStyle = "rgba(30, 41, 59, 0.7)";
    ctx.strokeStyle = "rgba(56, 189, 248, 0.6)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(width * 0.32, 0, width * 0.65, buildingY);
    ctx.fillRect(width * 0.32, 0, width * 0.65, buildingY);

    ctx.font = "700 10px JetBrains Mono, monospace";
    ctx.fillStyle = "#38bdf8";
    ctx.fillText(
      "NORTH CONCOURSE RETAIL // BUILDING PERIMETER",
      width * 0.35,
      24,
    );
    ctx.font = "500 9px JetBrains Mono, monospace";
    ctx.fillStyle = "rgba(148, 163, 184, 0.7)";
    ctx.fillText(
      "STOREFRONTS A-C (UNIQLO / VICTORIAN PLUMBING)",
      width * 0.35,
      40,
    );

    // 6. WAYFINDING & TICKET VALIDATOR MAST
    const mastX = width * 0.52;
    const mastY = height * 0.42;
    ctx.strokeStyle = "#00f0ff";
    ctx.fillStyle = "rgba(0, 240, 255, 0.15)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(mastX, mastY, 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fill();

    // Radar scan beam on mast
    ctx.strokeStyle = "rgba(0, 240, 255, 0.7)";
    ctx.beginPath();
    ctx.moveTo(mastX, mastY);
    ctx.lineTo(
      mastX + Math.cos(this.scanAngle) * 32,
      mastY + Math.sin(this.scanAngle) * 32,
    );
    ctx.stroke();

    ctx.font = "700 9px JetBrains Mono, monospace";
    ctx.fillStyle = "#00f0ff";
    ctx.fillText("MAST WF-01", mastX - 22, mastY + 26);

    // 7. SURVEILLANCE CAMERA CAM-01 FOV CONE
    const camX = width * 0.92;
    const camY = height * 0.88;

    ctx.fillStyle = "rgba(59, 130, 246, 0.06)";
    ctx.strokeStyle = "rgba(59, 130, 246, 0.3)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(camX, camY);
    ctx.lineTo(width * 0.22, height * 0.22);
    ctx.lineTo(width * 0.22, height * 0.95);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Camera mount icon
    ctx.fillStyle = "#3b82f6";
    ctx.beginPath();
    ctx.arc(camX, camY, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = "700 9px JetBrains Mono, monospace";
    ctx.fillStyle = "#60a5fa";
    ctx.fillText("CAM-01 [ACTIVE FOV]", camX - 95, camY + 4);

    // 8. TRAMWAY PEDESTRIAN CROSSING HAZARD ZONE (Hatched)
    const crossX = width * 0.25;
    const crossY = height * 0.52;
    const crossW = width * 0.22;
    const crossH = height * 0.32;
    ctx.strokeStyle = "rgba(245, 158, 11, 0.25)";
    ctx.lineWidth = 1;
    for (let offset = -crossH; offset < crossW; offset += 16) {
      ctx.beginPath();
      ctx.moveTo(crossX + Math.max(0, offset), crossY);
      ctx.lineTo(crossX + Math.min(crossW, offset + crossH), crossY + crossH);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(245, 158, 11, 0.6)";
    ctx.strokeRect(crossX, crossY, crossW, crossH);
    ctx.font = "700 8px JetBrains Mono, monospace";
    ctx.fillStyle = "rgba(245, 158, 11, 0.85)";
    ctx.fillText("TRAM CROSSING // LOOK BOTH WAYS", crossX + 6, crossY + 14);

    // 9. DENSITY HEATMAP GLOW OVER MAIN CONCOURSE
    if (crowdCount > 0) {
      let glowColor = "rgba(16, 185, 129, 0.18)";
      if (riskLevel === "CRITICAL") glowColor = "rgba(239, 68, 68, 0.35)";
      else if (riskLevel === "HIGH") glowColor = "rgba(249, 115, 22, 0.28)";
      else if (riskLevel === "MODERATE") glowColor = "rgba(245, 158, 11, 0.22)";

      const heatGrad = ctx.createRadialGradient(
        width * 0.58,
        height * 0.58,
        15,
        width * 0.58,
        height * 0.58,
        120,
      );
      heatGrad.addColorStop(0, glowColor);
      heatGrad.addColorStop(1, "transparent");
      ctx.fillStyle = heatGrad;
      ctx.fillRect(width * 0.32, height * 0.25, width * 0.55, height * 0.65);
    }

    // 10. LIVE PEDESTRIAN PARTICLES & VELOCITY VECTORS
    const concourseMinX = width * 0.32;
    const concourseMaxX = width * 0.85;
    const concourseMinY = height * 0.28;
    const concourseMaxY = height * 0.88;

    let particleColor = "#10b981";
    if (riskLevel === "CRITICAL") particleColor = "#ef4444";
    else if (riskLevel === "HIGH") particleColor = "#f97316";
    else if (riskLevel === "MODERATE") particleColor = "#f59e0b";

    this.particles.forEach((p) => {
      const dx = p.targetX - p.x;
      const dy = p.targetY - p.y;
      const dist = Math.hypot(dx, dy);

      if (dist < 8) {
        p.targetX =
          concourseMinX + Math.random() * (concourseMaxX - concourseMinX);
        p.targetY =
          concourseMinY + Math.random() * (concourseMaxY - concourseMinY);
      } else {
        p.x += (dx / dist) * p.speed * 40 * dt;
        p.y += (dy / dist) * p.speed * 40 * dt;
      }

      p.history.push({ x: p.x, y: p.y });
      if (p.history.length > 5) p.history.shift();

      if (p.history.length > 1) {
        ctx.strokeStyle = particleColor;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(p.history[0].x, p.history[0].y);
        for (let i = 1; i < p.history.length; i++) {
          ctx.lineTo(p.history[i].x, p.history[i].y);
        }
        ctx.stroke();
      }

      ctx.fillStyle = particleColor;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = particleColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size + 4, 0, Math.PI * 2);
      ctx.stroke();

      ctx.font = "600 8px JetBrains Mono, monospace";
      ctx.fillStyle = "#ffffff";
      ctx.fillText(`P#${p.id}`, p.x + 6, p.y + 3);
    });

    // 11. TACTICAL CAD HUD OVERLAYS & SCALE RULER
    ctx.fillStyle = "rgba(2, 11, 24, 0.88)";
    ctx.strokeStyle = "rgba(0, 240, 255, 0.35)";
    ctx.lineWidth = 1;
    ctx.strokeRect(10, 8, width - 20, 26);
    ctx.fillRect(10, 8, width - 20, 26);

    ctx.font = "700 10px JetBrains Mono, monospace";
    ctx.fillStyle = "#00f0ff";
    ctx.fillText(
      "📐 DIGITAL TWIN // MANCHESTER TRAM CONCOURSE (ZONE 1)",
      20,
      25,
    );

    ctx.font = "700 10px JetBrains Mono, monospace";
    ctx.fillStyle = "#34d399";
    ctx.fillText(
      `ACTIVE TWIN NODES: ${crowdCount} | DENSITY: ${density}%`,
      width - 260,
      25,
    );

    // Scale Ruler
    const rulerX = width - 150;
    const rulerY = height - 16;
    ctx.strokeStyle = "rgba(0, 240, 255, 0.7)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(rulerX, rulerY);
    ctx.lineTo(rulerX + 80, rulerY);
    ctx.moveTo(rulerX, rulerY - 4);
    ctx.lineTo(rulerX, rulerY + 4);
    ctx.moveTo(rulerX + 40, rulerY - 3);
    ctx.lineTo(rulerX + 40, rulerY + 3);
    ctx.moveTo(rulerX + 80, rulerY - 4);
    ctx.lineTo(rulerX + 80, rulerY + 4);
    ctx.stroke();

    ctx.font = "600 8px JetBrains Mono, monospace";
    ctx.fillStyle = "rgba(0, 240, 255, 0.8)";
    ctx.fillText("0m     5m    10m [1:100]", rulerX, rulerY - 6);

    // North Arrow Pointer
    const nX = 26;
    const nY = height - 26;
    ctx.strokeStyle = "#00f0ff";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(nX, nY + 12);
    ctx.lineTo(nX, nY - 8);
    ctx.lineTo(nX - 4, nY - 2);
    ctx.moveTo(nX, nY - 8);
    ctx.lineTo(nX + 4, nY - 2);
    ctx.stroke();
    ctx.font = "700 9px JetBrains Mono, monospace";
    ctx.fillStyle = "#00f0ff";
    ctx.fillText("N", nX - 3, nY - 12);
  }
}
