import React, { useRef, useEffect, useState, useCallback } from "react";
import {
  Camera,
  Play,
  Pause,
  Shield,
  Eye,
  Scan,
  Radio,
  Video,
  Upload,
  RotateCcw,
  Zap,
  RefreshCw,
} from "lucide-react";
import { useHub } from "../context/HubContext";
import {
  RealtimeBrowserDetector,
  ConcourseBlueprintEngine,
  drawDetections,
} from "../services/detector";
import { apiClient } from "../services/api";

export type FeedMode = "live" | "video" | "blueprint" | "webcam";

export const VideoFeed: React.FC = () => {
  const {
    selectedLocation,
    selectedReading,
    selectedLocationId,
    pushLiveTelemetry,
  } = useHub();
  const [feedMode, setFeedMode] = useState<FeedMode>("live");
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [detectionCount, setDetectionCount] = useState<number>(0);
  const [webcamError, setWebcamError] = useState<string | null>(null);
  const [customVideoUrl, setCustomVideoUrl] = useState<string | null>(null);
  const [isLiveStreamOnline, setIsLiveStreamOnline] = useState<boolean>(true);
  const [streamKey, setStreamKey] = useState<number>(0);

  const videoRef = useRef<HTMLVideoElement>(null);
  const webcamVideoRef = useRef<HTMLVideoElement>(null);
  const syntheticCanvasRef = useRef<HTMLCanvasElement>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const browserDetectorRef = useRef<RealtimeBrowserDetector>(
    new RealtimeBrowserDetector(),
  );
  const blueprintEngineRef = useRef<ConcourseBlueprintEngine>(
    new ConcourseBlueprintEngine(),
  );
  const animationFrameRef = useRef<number | null>(null);
  const lastTelemetryPostRef = useRef<number>(0);
  const lastWebcamCountRef = useRef<number>(0);

  // Live Python telemetry sync
  useEffect(() => {
    if (feedMode !== "live") return;

    let isMounted = true;
    const fetchPythonStats = async () => {
      try {
        const res = await fetch("http://localhost:5000/telemetry");
        if (res.ok && isMounted) {
          const stats = await res.json();
          if (typeof stats.person_count === "number") {
            setDetectionCount(stats.person_count);
            setIsLiveStreamOnline(true);

            pushLiveTelemetry({
              readingId: Date.now(),
              locationId: selectedLocationId || 1,
              locationName: selectedLocation?.locationName || "Gate 1",
              crowdCount: stats.person_count,
              crowdDensity: stats.crowd_density,
              surgeDetected: stats.surge_detected,
              movementAnomaly: stats.movement_anomaly,
              riskScore: stats.risk_score,
              riskLevel: stats.risk_level,
              alertStatus: "NONE",
              timestamp: new Date().toISOString(),
            });
          }
        }
      } catch {
        if (isMounted && selectedReading) {
          setDetectionCount(selectedReading.crowdCount);
        }
      }
    };

    fetchPythonStats();
    const interval = setInterval(fetchPythonStats, 500);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [
    feedMode,
    selectedReading,
    selectedLocation,
    selectedLocationId,
    pushLiveTelemetry,
  ]);

  // Handle Play / Pause sync with video elements
  useEffect(() => {
    if (videoRef.current && feedMode === "video") {
      if (isPlaying) {
        videoRef.current.play().catch(() => {});
      } else {
        videoRef.current.pause();
      }
    }
  }, [isPlaying, feedMode]);

  // Webcam Stream Management
  useEffect(() => {
    let stream: MediaStream | null = null;

    if (feedMode === "webcam") {
      navigator.mediaDevices
        ?.getUserMedia({
          video: {
            width: { ideal: 1280, min: 640 },
            height: { ideal: 720, min: 480 },
            facingMode: "user",
          },
        })
        .then((s) => {
          stream = s;
          if (webcamVideoRef.current) {
            webcamVideoRef.current.srcObject = s;
            webcamVideoRef.current.play().catch(() => {});
          }
          setWebcamError(null);
        })
        .catch((err) => {
          console.warn("Webcam access error:", err);
          setWebcamError("Webcam unavailable. Switched to Live AI Stream.");
          setFeedMode("live");
        });
    } else {
      if (webcamVideoRef.current && webcamVideoRef.current.srcObject) {
        const s = webcamVideoRef.current.srcObject as MediaStream;
        s.getTracks().forEach((t) => t.stop());
        webcamVideoRef.current.srcObject = null;
      }
    }

    return () => {
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
      }
    };
  }, [feedMode]);

  // Handle Custom Video Upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (customVideoUrl) {
        URL.revokeObjectURL(customVideoUrl);
      }
      const url = URL.createObjectURL(file);
      setCustomVideoUrl(url);
      setFeedMode("video");
      setIsPlaying(true);
    }
  };

  // Restart Video Playback
  const handleRestartVideo = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  // Retry Live Stream Connection
  const handleRetryLiveStream = () => {
    setIsLiveStreamOnline(true);
    setStreamKey((prev) => prev + 1);
  };

  // Transmit real-time in-browser detections to backend API
  const transmitBrowserTelemetry = useCallback(
    async (count: number) => {
      const now = Date.now();
      const shouldPostToDb = now - lastTelemetryPostRef.current >= 2000;

      // Always push to live telemetry panel (instant sync)
      const capacity = selectedLocation?.zoneCapacity || 40;
      const density = Number(
        Math.min(100, (count / capacity) * 100).toFixed(1),
      );
      const prevCount = lastWebcamCountRef.current;
      lastWebcamCountRef.current = count;
      const surgeDetected = count - prevCount >= 4 && count > 4;

      let riskLevel: "NORMAL" | "MODERATE" | "HIGH" | "CRITICAL" = "NORMAL";
      let riskScore = density * 0.4;
      if (density >= 75) {
        riskLevel = "HIGH";
        riskScore = 65 + (density - 75) * 0.6;
      } else if (density >= 40) {
        riskLevel = "MODERATE";
        riskScore = 40 + (density - 40) * 0.5;
      }
      if (surgeDetected) {
        riskScore += 25;
        riskLevel = density >= 60 ? "CRITICAL" : "HIGH";
      }
      riskScore = Number(Math.min(100, Math.max(0, riskScore)).toFixed(1));

      pushLiveTelemetry({
        readingId: Date.now(),
        locationId: selectedLocationId || 1,
        locationName: selectedLocation?.locationName || "Gate 1",
        crowdCount: count,
        crowdDensity: density,
        surgeDetected,
        movementAnomaly: false,
        riskScore,
        riskLevel,
        alertStatus: "NONE",
        timestamp: new Date().toISOString(),
      });

      // Only post to DB every 2s to avoid flooding
      if (shouldPostToDb) {
        lastTelemetryPostRef.current = now;
        try {
          await apiClient.postCrowdReading({
            locationId: selectedLocationId || 1,
            crowdCount: count,
            crowdDensity: density,
            surgeDetected,
            movementAnomaly: false,
            riskScore,
            riskLevel,
          });
        } catch (err) {
          console.warn("Could not sync browser telemetry:", err);
        }
      }
    },
    [selectedLocation, selectedLocationId, pushLiveTelemetry],
  );

  // Render Loop for real-time AI detection / overlay
  useEffect(() => {
    const renderLoop = async () => {
      if (!isPlaying) {
        animationFrameRef.current = requestAnimationFrame(renderLoop);
        return;
      }

      const overlayCanvas = overlayCanvasRef.current;
      const syntheticCanvas = syntheticCanvasRef.current;

      // 1. ARCHITECTURAL CAD DIGITAL TWIN BLUEPRINT
      if (feedMode === "blueprint" && syntheticCanvas) {
        const sCtx = syntheticCanvas.getContext("2d");
        const canvasWidth = syntheticCanvas.width || 640;
        const canvasHeight = syntheticCanvas.height || 360;
        const activeCount = selectedReading?.crowdCount ?? detectionCount ?? 9;
        const activeDensity = selectedReading?.crowdDensity ?? 22.5;
        const activeRisk = selectedReading?.riskLevel ?? "NORMAL";

        if (sCtx) {
          blueprintEngineRef.current.render(
            sCtx,
            canvasWidth,
            canvasHeight,
            activeCount,
            activeDensity,
            activeRisk,
          );
        }
        setDetectionCount(activeCount);
      }
      // 2. WEBCAM REAL-TIME AI DETECTION (TensorFlow COCO-SSD)
      else if (
        feedMode === "webcam" &&
        webcamVideoRef.current &&
        overlayCanvas
      ) {
        const video = webcamVideoRef.current;
        const ctx = overlayCanvas.getContext("2d");
        const canvasWidth = overlayCanvas.width || 640;
        const canvasHeight = overlayCanvas.height || 360;

        if (video.readyState >= 2 && video.videoWidth > 0) {
          const detections =
            await browserDetectorRef.current.detectFrame(video);
          setDetectionCount(detections.length);

          if (ctx) {
            const scaleX = canvasWidth / video.videoWidth;
            const scaleY = canvasHeight / video.videoHeight;
            drawDetections(
              ctx,
              detections,
              canvasWidth,
              canvasHeight,
              selectedReading?.riskLevel || "NORMAL",
              { scaleX, scaleY },
            );
          }

          // Sync webcam telemetry to backend
          transmitBrowserTelemetry(detections.length);
        }
      }
      // 3. VIDEO REAL-TIME AI DETECTION (TensorFlow COCO-SSD)
      else if (feedMode === "video" && videoRef.current && overlayCanvas) {
        const video = videoRef.current;
        const ctx = overlayCanvas.getContext("2d");
        const canvasWidth = overlayCanvas.width || 640;
        const canvasHeight = overlayCanvas.height || 360;

        if (video.readyState >= 2 && video.videoWidth > 0) {
          const detections =
            await browserDetectorRef.current.detectFrame(video);
          setDetectionCount(detections.length);

          if (ctx) {
            const scaleX = canvasWidth / video.videoWidth;
            const scaleY = canvasHeight / video.videoHeight;
            drawDetections(
              ctx,
              detections,
              canvasWidth,
              canvasHeight,
              selectedReading?.riskLevel || "NORMAL",
              { scaleX, scaleY },
            );
          }

          // Sync video telemetry to backend
          transmitBrowserTelemetry(detections.length);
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
  }, [isPlaying, feedMode, selectedReading, transmitBrowserTelemetry]);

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
              <span>LIVE AI VISION STREAM</span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-red-500/20 dark:bg-red-500/30 text-red-700 dark:text-red-300 border border-red-500/40 dark:border-red-500/50 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                LIVE REC
              </span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-300 truncate font-medium">
              {selectedLocation?.locationName.replace(/Gate/gi, "Zone") ||
                "Zone 1 - North Concourse"}{" "}
              · YOLOv11s + ByteTrack Feed
            </p>
          </div>
        </div>

        {/* Stream Source Mode Selector */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-200 dark:bg-slate-900/90 p-1.5 rounded-xl border border-slate-300 dark:border-white/15 text-xs shadow-inner">
          <button
            onClick={() => {
              setFeedMode("live");
              handleRetryLiveStream();
            }}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
              feedMode === "live"
                ? "bg-blue-600 text-white shadow-md shadow-blue-500/40"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
            }`}
            title="Real-time live YOLO detection stream from Python"
          >
            <Zap className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
            <span>Live AI Stream</span>
          </button>

          <button
            onClick={() => setFeedMode("video")}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
              feedMode === "video"
                ? "bg-blue-600 text-white shadow-md shadow-blue-500/40"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
            }`}
            title="Pre-recorded CCTV camera video footage"
          >
            <Video className="w-3.5 h-3.5" />
            <span>CCTV Footage</span>
          </button>
          <button
            onClick={() => setFeedMode("blueprint")}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
              feedMode === "blueprint"
                ? "bg-blue-600 text-white shadow-md shadow-blue-500/40"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
            }`}
            title="Architectural CAD Digital Twin Blueprint of the Tram Concourse"
          >
            <Scan className="w-3.5 h-3.5 text-cyan-400" />
            <span>Blueprint Twin</span>
          </button>

          <button
            onClick={() => setFeedMode("webcam")}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
              feedMode === "webcam"
                ? "bg-blue-600 text-white shadow-md shadow-blue-500/40"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
            }`}
            title="Direct live browser webcam"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Webcam</span>
          </button>

          {/* Hidden File Input for Custom Video Upload */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept="video/*"
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-2.5 py-1.5 rounded-lg font-bold text-slate-600 dark:text-slate-300 hover:text-blue-500 dark:hover:text-blue-400 transition-all flex items-center gap-1"
            title="Upload custom CCTV video clip"
          >
            <Upload className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Upload</span>
          </button>
        </div>
      </div>

      {webcamError && (
        <div className="mb-3 px-3.5 py-2 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-800 dark:text-amber-200 text-xs font-medium flex items-center gap-2">
          <span>⚠️ {webcamError}</span>
        </div>
      )}

      {/* Video / Canvas Viewport */}
      <div className="relative flex-1 min-h-[320px] sm:min-h-[380px] bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 dark:border-white/20 flex items-center justify-center group shadow-2xl">
        {/* 1. Live Python YOLO MJPEG Stream */}
        {feedMode === "live" && isLiveStreamOnline && (
          <img
            key={streamKey}
            src={`http://localhost:5000/video_feed?t=${streamKey}`}
            alt="CrowdGuard Live YOLO Vision Stream"
            className="absolute inset-0 w-full h-full object-cover"
            onError={() => setIsLiveStreamOnline(false)}
            onLoad={() => setIsLiveStreamOnline(true)}
          />
        )}

        {/* Live Stream Offline Fallback Banner */}
        {feedMode === "live" && !isLiveStreamOnline && (
          <div className="relative z-10 p-6 max-w-md text-center flex flex-col items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center shadow-lg">
              <Zap className="w-6 h-6 animate-pulse" />
            </div>
            <h4 className="text-white font-bold text-base">
              Live Python YOLO Stream Offline
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              Start the Python detection script in your terminal to view the
              live YOLO stream with real-time bounding boxes:
            </p>
            <code className="bg-slate-900 text-emerald-400 font-mono text-xs px-3 py-1.5 rounded-lg border border-emerald-500/30 shadow-inner">
              python app.py
            </code>
            <div className="flex items-center gap-2 mt-2">
              <button
                onClick={handleRetryLiveStream}
                className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md transition-all"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry Stream</span>
              </button>
              <button
                onClick={() => setFeedMode("video")}
                className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs shadow transition-all"
              >
                View CCTV Video
              </button>
            </div>
          </div>
        )}

        {/* 2. CCTV Video Element */}
        <video
          ref={videoRef}
          src={customVideoUrl || "/videos/capture.mp4"}
          playsInline
          muted
          loop
          autoPlay
          className={`absolute inset-0 w-full h-full object-cover ${feedMode === "video" ? "block" : "hidden"}`}
        />

        {/* 3. Architectural CAD Digital Twin Blueprint Canvas */}
        <canvas
          ref={syntheticCanvasRef}
          width={640}
          height={360}
          className={`absolute inset-0 w-full h-full object-cover ${feedMode === "blueprint" ? "block" : "hidden"}`}
        />

        {/* 4. Live Webcam Element */}
        <video
          ref={webcamVideoRef}
          playsInline
          muted
          autoPlay
          className={`absolute inset-0 w-full h-full object-cover ${feedMode === "webcam" ? "block" : "hidden"}`}
        />

        {/* Real-time Bounding Box Canvas Overlay (for webcam & video) */}
        {(feedMode === "webcam" || feedMode === "video") && (
          <canvas
            ref={overlayCanvasRef}
            width={640}
            height={360}
            className="absolute inset-0 w-full h-full object-cover pointer-events-none z-10"
          />
        )}

        {/* Tactical HUD Overlay Elements */}
        {/* Top Left Watermark */}
        <div className="absolute top-3.5 left-3.5 z-20 pointer-events-none bg-slate-950/85 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/20 text-xs font-mono text-white flex items-center gap-2 shadow-lg">
          <Scan className="w-4 h-4 text-blue-400" />
          <span className="font-bold">
            CAM-0{selectedLocation?.locationId || 1} ·{" "}
            {selectedLocation?.locationName
              .replace(/Gate/gi, "ZONE")
              .split("-")[0]
              .trim() || "ZONE 1"}
          </span>
        </div>

        {/* Top Right Live Detections Counter */}
        <div className="absolute top-3.5 right-3.5 z-20 pointer-events-none bg-slate-950/85 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/20 text-xs font-mono flex items-center gap-2 shadow-lg">
          {feedMode === "live" ? (
            isLiveStreamOnline ? (
              <>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="font-extrabold text-emerald-300">
                  {detectionCount} PERSONS (PYTHON YOLO)
                </span>
              </>
            ) : (
              <>
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                <span className="font-extrabold text-amber-300">
                  STREAM OFFLINE
                </span>
              </>
            )
          ) : feedMode === "blueprint" ? (
            <>
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              <span className="font-extrabold text-cyan-300">
                {detectionCount} ACTIVE BLUEPRINT NODES
              </span>
            </>
          ) : feedMode === "webcam" ? (
            <>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-extrabold text-emerald-300">
                {detectionCount} {detectionCount === 1 ? "PERSON" : "PERSONS"}{" "}
                DETECTED (WEBCAM AI)
              </span>
            </>
          ) : (
            <>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-extrabold text-emerald-300">
                {detectionCount} {detectionCount === 1 ? "PERSON" : "PERSONS"}{" "}
                DETECTED (VIDEO AI)
              </span>
            </>
          )}
        </div>

        {/* Bottom Left AI Model & FPS */}
        <div className="absolute bottom-3.5 left-3.5 z-20 pointer-events-none bg-slate-950/85 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/20 text-[11px] font-mono text-slate-200 flex items-center gap-2 shadow-lg">
          <Shield className="w-3.5 h-3.5 text-blue-400" />
          <span>
            {feedMode === "live"
              ? isLiveStreamOnline
                ? "Live Python YOLOv11s + ByteTrack Stream · 30 FPS"
                : "Waiting for 'python app.py' to start..."
              : feedMode === "webcam"
                ? "TensorFlow COCO-SSD · In-Browser Real-Time AI · 30 FPS"
                : feedMode === "video"
                  ? "TensorFlow COCO-SSD · In-Browser Video AI · 30 FPS"
                  : "Architectural CAD Digital Twin · Metrolink Tram Concourse"}
          </span>
        </div>

        {/* Play / Pause / Restart Control Buttons (for video mode) */}
        {feedMode === "video" && (
          <div className="absolute bottom-3.5 right-3.5 z-20 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={handleRestartVideo}
              className="glass-button p-2.5 rounded-xl text-white hover:text-blue-400 transition-all shadow-lg"
              title="Restart Video"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="glass-button p-2.5 rounded-xl text-white hover:text-blue-400 transition-all shadow-lg"
              title={isPlaying ? "Pause Vision Feed" : "Resume Vision Feed"}
            >
              {isPlaying ? (
                <Pause className="w-4 h-4" />
              ) : (
                <Play className="w-4 h-4" />
              )}
            </button>
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="mt-3.5 flex items-center justify-between text-xs text-slate-500 dark:text-slate-300 px-1 font-medium">
        <span className="flex items-center gap-2">
          <Radio className="w-3.5 h-3.5 text-blue-500 dark:text-blue-400 animate-pulse" />
          <span>
            {feedMode === "live"
              ? isLiveStreamOnline
                ? "Live Python YOLO Stream Connected with ByteTrack Tracking"
                : "Waiting for Python Video Stream..."
              : feedMode === "video"
                ? "Streaming CCTV Footage with Video Playback"
                : feedMode === "webcam"
                  ? "Streaming Live Webcam Feed"
                  : "Real-Time Digital Twin CAD Blueprint"}
          </span>
        </span>
        <span className="font-mono text-slate-600 dark:text-slate-400 bg-slate-200 dark:bg-slate-900/80 px-2 py-0.5 rounded border border-slate-300 dark:border-white/10">
          Source:{" "}
          {feedMode === "live"
            ? "PYTHON YOLO STREAM"
            : feedMode === "blueprint"
              ? "CAD BLUEPRINT TWIN"
              : feedMode.toUpperCase()}
        </span>
      </div>
    </div>
  );
};
