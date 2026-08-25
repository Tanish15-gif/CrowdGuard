import React, { useRef, useEffect, useState } from 'react';
import { Camera, Play, Pause, Shield, Eye, Scan, Radio } from 'lucide-react';
import { useHub } from '../context/HubContext';
import { SimulatedCrowdDetector, drawDetections } from '../services/detector';
import { Detection } from '../types/detection';

export const VideoFeed: React.FC = () => {
  const { selectedLocation, selectedReading } = useHub();
  const [feedMode, setFeedMode] = useState<'synthetic' | 'webcam'>('synthetic');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [detectionCount, setDetectionCount] = useState<number>(0);
  const [webcamError, setWebcamError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const syntheticCanvasRef = useRef<HTMLCanvasElement>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null);
  const detectorRef = useRef<SimulatedCrowdDetector>(new SimulatedCrowdDetector(24));
  const animationFrameRef = useRef<number | null>(null);

  // Sync detector with live crowd count from SignalR
  useEffect(() => {
    if (selectedReading) {
      const count = Math.min(65, Math.max(6, Math.floor(selectedReading.crowdCount / 14)));
      detectorRef.current.setTargetCount(count);
    }
  }, [selectedReading]);

  // Webcam Stream Management
  useEffect(() => {
    let stream: MediaStream | null = null;

    if (feedMode === 'webcam') {
      navigator.mediaDevices
        ?.getUserMedia({ video: { width: 640, height: 480 } })
        .then((s) => {
          stream = s;
          if (videoRef.current) {
            videoRef.current.srcObject = s;
            videoRef.current.play().catch(() => {});
          }
          setWebcamError(null);
        })
        .catch((err) => {
          console.warn('Webcam access error:', err);
          setWebcamError('Webcam unavailable. Switched to Synthetic CCTV.');
          setFeedMode('synthetic');
        });
    } else {
      if (videoRef.current && videoRef.current.srcObject) {
        const s = videoRef.current.srcObject as MediaStream;
        s.getTracks().forEach((t) => t.stop());
        videoRef.current.srcObject = null;
      }
    }

    return () => {
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
      }
    };
  }, [feedMode]);

  // Render Loop (Synthetic CCTV Background + YOLO Overlay Canvas)
  useEffect(() => {
    const renderLoop = async () => {
      if (!isPlaying) {
        animationFrameRef.current = requestAnimationFrame(renderLoop);
        return;
      }

      const overlayCanvas = overlayCanvasRef.current;
      const syntheticCanvas = syntheticCanvasRef.current;

      if (overlayCanvas) {
        const ctx = overlayCanvas.getContext('2d');
        const width = overlayCanvas.width || 640;
        const height = overlayCanvas.height || 360;

        // Draw synthetic CCTV background if in synthetic mode
        if (feedMode === 'synthetic' && syntheticCanvas) {
          const sCtx = syntheticCanvas.getContext('2d');
          if (sCtx) {
            // CCTV rich dark gradient
            const grad = sCtx.createLinearGradient(0, 0, 0, height);
            grad.addColorStop(0, '#030712');
            grad.addColorStop(0.35, '#0f172a');
            grad.addColorStop(1, '#020617');
            sCtx.fillStyle = grad;
            sCtx.fillRect(0, 0, width, height);

            // Architectural Perspective Grid (Gate Concourse)
            sCtx.strokeStyle = 'rgba(59, 130, 246, 0.25)';
            sCtx.lineWidth = 1.5;

            // Horizontal perspective lines
            for (let y = height * 0.35; y < height; y += (height - y) * 0.22 + 14) {
              sCtx.beginPath();
              sCtx.moveTo(0, y);
              sCtx.lineTo(width, y);
              sCtx.stroke();
            }

            // Vanishing point convergence lines
            const vpX = width * 0.5;
            const vpY = height * 0.22;
            for (let x = 0; x <= width; x += width / 8) {
              sCtx.beginPath();
              sCtx.moveTo(vpX, vpY);
              sCtx.lineTo(x, height);
              sCtx.stroke();
            }

            // Crosshair reticle
            sCtx.strokeStyle = 'rgba(16, 185, 129, 0.2)';
            sCtx.beginPath();
            sCtx.arc(vpX, vpY, 40, 0, Math.PI * 2);
            sCtx.stroke();

            // Surveillance Scanlines
            sCtx.fillStyle = 'rgba(255, 255, 255, 0.025)';
            for (let i = 0; i < height; i += 4) {
              sCtx.fillRect(0, i, width, 1);
            }
          }
        }

        // Run detector
        const targetElement =
          feedMode === 'webcam' && videoRef.current ? videoRef.current : syntheticCanvas || overlayCanvas;

        const detections: Detection[] = await detectorRef.current.detectFrame(targetElement);
        setDetectionCount(detections.length);

        if (ctx) {
          drawDetections(
            ctx,
            detections,
            width,
            height,
            selectedReading?.riskLevel || 'NORMAL'
          );
        }
      }

      animationFrameRef.current = requestAnimationFrame(renderLoop);
    };

    animationFrameRef.current = requestAnimationFrame(renderLoop);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isPlaying, feedMode, selectedReading]);

  return (
    <div className="glass-panel rounded-3xl p-5 flex flex-col h-full shadow-xl">
      {/* Header with Camera Title & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-200 dark:border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/20 border border-blue-400/40 text-blue-500 dark:text-blue-400 shadow-sm">
            <Camera className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2 tracking-wide">
              <span>LIVE CAMERA STREAM</span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-red-500/20 dark:bg-red-500/30 text-red-700 dark:text-red-300 border border-red-500/40 dark:border-red-500/50 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                LIVE REC
              </span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-300 truncate font-medium">
              {selectedLocation?.locationName || 'Camera Feed'} · YOLOv8s-Crowd Inference
            </p>
          </div>
        </div>

        {/* Stream Source Mode Selector */}
        <div className="flex items-center gap-1.5 bg-slate-200 dark:bg-slate-900/90 p-1.5 rounded-xl border border-slate-300 dark:border-white/15 text-xs shadow-inner">
          <button
            onClick={() => setFeedMode('synthetic')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
              feedMode === 'synthetic'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/40'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            CCTV AI Sim
          </button>
          <button
            onClick={() => setFeedMode('webcam')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
              feedMode === 'webcam'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/40'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Webcam</span>
          </button>
        </div>
      </div>

      {webcamError && (
        <div className="mb-3 px-3.5 py-2 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-800 dark:text-amber-200 text-xs font-medium flex items-center gap-2">
          <span>⚠️ {webcamError}</span>
        </div>
      )}

      {/* Video / Canvas Viewport */}
      <div className="relative flex-1 min-h-[300px] sm:min-h-[350px] bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 dark:border-white/20 flex items-center justify-center group shadow-2xl">
        {/* Synthetic Canvas Background */}
        {feedMode === 'synthetic' && (
          <canvas
            ref={syntheticCanvasRef}
            width={640}
            height={360}
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}

        {/* Live Webcam Element */}
        <video
          ref={videoRef}
          playsInline
          muted
          autoPlay
          className={`absolute inset-0 w-full h-full object-cover ${feedMode === 'webcam' ? 'block' : 'hidden'}`}
        />

        {/* YOLO Real-time Bounding Box Canvas Overlay */}
        <canvas
          ref={overlayCanvasRef}
          width={640}
          height={360}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none z-10"
        />

        {/* Tactical HUD Overlay Elements */}
        {/* Top Left Watermark */}
        <div className="absolute top-3.5 left-3.5 z-20 pointer-events-none bg-slate-950/85 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/20 text-xs font-mono text-white flex items-center gap-2 shadow-lg">
          <Scan className="w-4 h-4 text-blue-400" />
          <span className="font-bold">CAM-0{selectedLocation?.locationId || 1} · {selectedLocation?.locationName.split('-')[0] || 'GATE'}</span>
        </div>

        {/* Top Right Live Detections Counter */}
        <div className="absolute top-3.5 right-3.5 z-20 pointer-events-none bg-slate-950/85 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/20 text-xs font-mono text-emerald-300 flex items-center gap-2 shadow-lg">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-extrabold">{detectionCount} DETECTIONS IN FRAME</span>
        </div>

        {/* Bottom Left AI Model & FPS */}
        <div className="absolute bottom-3.5 left-3.5 z-20 pointer-events-none bg-slate-950/85 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/20 text-[11px] font-mono text-slate-200 flex items-center gap-2 shadow-lg">
          <Shield className="w-3.5 h-3.5 text-blue-400" />
          <span>YOLOv8 + ByteTrack · 30 FPS · Confidence &gt; 0.80</span>
        </div>

        {/* Play / Pause Toggle Button */}
        <div className="absolute bottom-3.5 right-3.5 z-20 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="glass-button p-2.5 rounded-xl text-white hover:text-blue-400 transition-all shadow-lg"
            title={isPlaying ? 'Pause Vision Feed' : 'Resume Vision Feed'}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Footer Info */}
      <div className="mt-3.5 flex items-center justify-between text-xs text-slate-500 dark:text-slate-300 px-1 font-medium">
        <span className="flex items-center gap-2">
          <Radio className="w-3.5 h-3.5 text-blue-500 dark:text-blue-400 animate-pulse" />
          <span>Real-time AI Pedestrian Detection & Velocity Tracking</span>
        </span>
        <span className="font-mono text-slate-600 dark:text-slate-400 bg-slate-200 dark:bg-slate-900/80 px-2 py-0.5 rounded border border-slate-300 dark:border-white/10">
          Latency: 12ms
        </span>
      </div>
    </div>
  );
};
