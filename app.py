#!/usr/bin/env python3
"""
CrowdGuard - Real-Time YOLO Crowd Detection & Telemetry Feed
Monitors video feeds (pre-recorded CCTV or live webcam), detects persons via YOLO + ByteTrack,
computes real-time crowd density, surge detection, and risk scoring, and transmits telemetry to the .NET backend.
"""

import os
import sys
import time
import argparse
import requests
import socketserver
import threading
import json
from http.server import HTTPServer, BaseHTTPRequestHandler
from datetime import datetime
import cv2
from ultralytics import YOLO

# Global buffer for MJPEG web streaming and telemetry
latest_frame_jpeg = None
frame_lock = threading.Lock()
latest_stats = {
    "person_count": 0,
    "crowd_density": 0.0,
    "risk_score": 0.0,
    "risk_level": "NORMAL",
    "surge_detected": False,
    "movement_anomaly": False,
    "fps": 30.0,
    "location_id": 1,
}


class ThreadedHTTPServer(socketserver.ThreadingMixIn, HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


class MJPEGStreamHandler(BaseHTTPRequestHandler):
    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', '*')
        self.end_headers()

    def do_GET(self):
        clean_path = self.path.split('?')[0].rstrip('/')
        if clean_path in ['/video_feed', '', '/video']:
            self.send_response(200)
            self.send_header('Age', '0')
            self.send_header('Cache-Control', 'no-cache, private, no-store, must-revalidate')
            self.send_header('Pragma', 'no-cache')
            self.send_header('Content-Type', 'multipart/x-mixed-replace; boundary=FRAME')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            try:
                while True:
                    with frame_lock:
                        frame_data = latest_frame_jpeg
                    if frame_data is not None:
                        self.wfile.write(b'--FRAME\r\n')
                        self.send_header('Content-Type', 'image/jpeg')
                        self.send_header('Content-Length', str(len(frame_data)))
                        self.end_headers()
                        self.wfile.write(frame_data)
                        self.wfile.write(b'\r\n')
                        self.wfile.flush()
                    time.sleep(0.033)
            except (BrokenPipeError, ConnectionResetError, Exception):
                pass
        elif clean_path in ['/telemetry', '/stats']:
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.send_header('Cache-Control', 'no-cache')
            self.end_headers()
            with frame_lock:
                stats_copy = dict(latest_stats)
            self.wfile.write(json.dumps(stats_copy).encode('utf-8'))
        elif clean_path == '/health':
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            self.wfile.write(b'{"status":"ok","vision":"yolo11s"}')
        else:
            self.send_error(404)

    def log_message(self, format, *args):
        return  # Suppress HTTP request logs in terminal


def parse_arguments():
    parser = argparse.ArgumentParser(
        description="CrowdGuard - Real-Time YOLO Crowd Detection & Analytics Streamer"
    )
    default_source = "videos/capture.mp4" if os.path.exists("videos/capture.mp4") else "0"

    parser.add_argument(
        "-s", "--source",
        type=str,
        default=default_source,
        help="Path to video file (e.g., videos/capture.mp4) or webcam index (e.g., 0)"
    )
    parser.add_argument(
        "-m", "--model",
        type=str,
        default="yolo11s.pt",
        help="YOLO model weights path (default: yolo11s.pt)"
    )
    parser.add_argument(
        "--location-id",
        type=int,
        default=1,
        help="Target Location ID in CrowdGuard backend (default: 1)"
    )
    parser.add_argument(
        "--location-name",
        type=str,
        default="Gate 1 - North Concourse",
        help="Location name label (default: 'Gate 1 - North Concourse')"
    )
    parser.add_argument(
        "--capacity",
        type=int,
        default=40,
        help="Max safe capacity for this camera zone (default: 40)"
    )
    parser.add_argument(
        "--backend-url",
        type=str,
        default="http://localhost:5017/api/crowd-readings",
        help="Backend API endpoint (default: http://localhost:5017/api/crowd-readings)"
    )
    parser.add_argument(
        "--stream-port",
        type=int,
        default=5000,
        help="Port for live HTTP MJPEG stream for the frontend (default: 5000)"
    )
    parser.add_argument(
        "--no-stream",
        action="store_true",
        help="Disable the live HTTP MJPEG streaming server"
    )
    parser.add_argument(
        "--interval",
        type=float,
        default=2.0,
        help="Telemetry POST interval in seconds (default: 2.0)"
    )
    parser.add_argument(
        "--conf",
        type=float,
        default=0.25,
        help="YOLO detection confidence threshold (default: 0.25)"
    )
    parser.add_argument(
        "--surge-threshold",
        type=int,
        default=8,
        help="Count increase threshold within interval to trigger sudden surge (default: 8)"
    )
    parser.add_argument(
        "--no-loop",
        action="store_true",
        help="Disable automatic looping when reading video files"
    )
    parser.add_argument(
        "--headless",
        action="store_true",
        help="Run without opening an OpenCV GUI display window"
    )
    parser.add_argument(
        "--no-track",
        action="store_true",
        help="Disable ByteTrack multi-object tracking"
    )

    return parser.parse_args()


def calculate_risk(crowd_density, surge_detected, movement_anomaly):
    """
    Computes risk score (0-100) and categorical risk level
    matching the CrowdGuard XAI risk calculation model.
    """
    if crowd_density < 40:
        base_level = "NORMAL"
        base_score = crowd_density * 0.40
    elif crowd_density < 75:
        base_level = "MODERATE"
        base_score = 40.0 + (crowd_density - 40.0) * 0.50
    else:
        base_level = "HIGH"
        base_score = 65.0 + (crowd_density - 75.0) * 0.60

    risk_score = base_score
    risk_level = base_level

    # Surge escalation
    if surge_detected:
        risk_score += 22.0
        risk_level = "CRITICAL" if crowd_density >= 60 else "HIGH"

    # Movement anomaly escalation
    if movement_anomaly:
        risk_score += 15.0
        if risk_level == "NORMAL":
            risk_level = "MODERATE"

    risk_score = round(max(0.0, min(100.0, risk_score)), 1)
    return risk_level, risk_score


def draw_hud(frame, person_count, density, risk_level, risk_score, surge_detected, movement_anomaly, fps, location_name):
    """
    Renders a tactical surveillance HUD on the OpenCV frame.
    """
    h, w = frame.shape[:2]

    # Color definitions (BGR)
    colors = {
        "NORMAL": (64, 200, 72),      # Emerald Green
        "MODERATE": (30, 180, 245),   # Amber/Yellow
        "HIGH": (20, 120, 245),       # Orange
        "CRITICAL": (45, 45, 235)     # Bright Red
    }
    accent_color = colors.get(risk_level, (64, 200, 72))

    # Top Semi-Transparent HUD Bar
    overlay = frame.copy()
    cv2.rectangle(overlay, (0, 0), (w, 64), (15, 20, 30), -1)
    cv2.addWeighted(overlay, 0.75, frame, 0.25, 0, frame)

    # Top border line with risk accent color
    cv2.line(frame, (0, 64), (w, 64), accent_color, 2)

    # Left: Camera & Location
    cv2.putText(frame, f"CAM-01 | {location_name.upper()}", (16, 26),
                cv2.FONT_HERSHEY_SIMPLEX, 0.65, (240, 240, 240), 2)
    time_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    cv2.putText(frame, f"LIVE REC  {time_str}  [{fps:.1f} FPS]", (16, 50),
                cv2.FONT_HERSHEY_SIMPLEX, 0.45, (160, 175, 190), 1)

    # Center: Crowd Stats & Density Bar
    center_x = max(w // 2 - 120, 280)
    cv2.putText(frame, f"PEOPLE: {person_count}", (center_x, 26),
                cv2.FONT_HERSHEY_SIMPLEX, 0.65, (255, 255, 255), 2)
    cv2.putText(frame, f"DENSITY: {density}%", (center_x + 130, 26),
                cv2.FONT_HERSHEY_SIMPLEX, 0.65, (255, 255, 255), 2)

    # Density Mini Progress Bar
    bar_w, bar_h = 240, 8
    bar_x, bar_y = center_x, 38
    cv2.rectangle(frame, (bar_x, bar_y), (bar_x + bar_w, bar_y + bar_h), (50, 60, 70), -1)
    fill_w = int(bar_w * (min(density, 100) / 100.0))
    cv2.rectangle(frame, (bar_x, bar_y), (bar_x + fill_w, bar_y + bar_h), accent_color, -1)

    # Right: Risk Level Badge
    badge_text = f"RISK: {risk_level} ({risk_score:.0f})"
    text_size = cv2.getTextSize(badge_text, cv2.FONT_HERSHEY_SIMPLEX, 0.65, 2)[0]
    badge_x = w - text_size[0] - 28
    cv2.rectangle(frame, (badge_x - 8, 14), (badge_x + text_size[0] + 8, 48), accent_color, -1)
    cv2.putText(frame, badge_text, (badge_x, 36),
                cv2.FONT_HERSHEY_SIMPLEX, 0.65, (0, 0, 0) if risk_level != "CRITICAL" else (255, 255, 255), 2)

    # Surge Alert Banner (if active)
    if surge_detected:
        alert_y = 100
        alert_w = 340
        cv2.rectangle(frame, (16, alert_y - 24), (16 + alert_w, alert_y + 12), (0, 0, 200), -1)
        cv2.putText(frame, "⚠️ SUDDEN CROWD SURGE DETECTED!", (24, alert_y),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.55, (255, 255, 255), 2)

    # Movement Anomaly Banner
    if movement_anomaly:
        ano_y = 140 if surge_detected else 100
        cv2.rectangle(frame, (16, ano_y - 24), (16 + 320, ano_y + 12), (0, 140, 255), -1)
        cv2.putText(frame, "⚡ RAPID MOVEMENT ANOMALY", (24, ano_y),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.55, (0, 0, 0), 2)


def main():
    global latest_frame_jpeg
    args = parse_arguments()

    print("=" * 65)
    print(" 🛡️  CROWDGUARD AI - REAL-TIME VISION & TELEMETRY STREAMER")
    print("=" * 65)

    # Determine input source
    source_val = args.source
    is_webcam = False
    if source_val.isdigit():
        source_val = int(source_val)
        is_webcam = True
        print(f"[*] Input Source: Live Webcam (Index {source_val})")
    else:
        if not os.path.exists(source_val):
            print(f"[!] Warning: Specified source '{source_val}' not found.")
            if os.path.exists("videos/capture.mp4"):
                source_val = "videos/capture.mp4"
                print(f"[*] Falling back to default video: {source_val}")
            else:
                source_val = 0
                is_webcam = True
                print("[*] Falling back to webcam 0")
        else:
            print(f"[*] Input Source: Video File '{source_val}'")

    print(f"[*] Target Location ID : {args.location_id} ({args.location_name})")
    print(f"[*] Zone Max Capacity  : {args.capacity} persons")
    print(f"[*] Telemetry Endpoint : {args.backend_url}")
    print(f"[*] Post Interval      : {args.interval}s")
    print(f"[*] Tracking Enabled   : {not args.no_track}")
    print(f"[*] Display Mode       : {'Headless (No GUI)' if args.headless else 'OpenCV GUI Window'}")
    
    # Start Live MJPEG Web Stream
    if not args.no_stream:
        try:
            stream_server = ThreadedHTTPServer(('0.0.0.0', args.stream_port), MJPEGStreamHandler)
            stream_thread = threading.Thread(target=stream_server.serve_forever, daemon=True)
            stream_thread.start()
            print(f"[+] 🌐 Live Frontend Stream: http://localhost:{args.stream_port}/video_feed")
        except Exception as e:
            print(f"[!] Warning: Could not start web stream server on port {args.stream_port}: {e}")

    print("=" * 65)

    # Load YOLO Model
    print(f"[*] Loading YOLO model weights from '{args.model}'...")
    try:
        model = YOLO(args.model)
        print("[+] YOLO model loaded successfully.")
    except Exception as e:
        print(f"[!] Error loading YOLO model '{args.model}': {e}")
        print("[*] Attempting fallback to 'yolov8n.pt'...")
        model = YOLO("yolov8n.pt")

    cap = cv2.VideoCapture(source_val)

    if not cap.isOpened():
        print(f"[X] FATAL: Could not open video source '{source_val}'.")
        sys.exit(1)

    fps_val = cap.get(cv2.CAP_PROP_FPS)
    if fps_val is None or fps_val <= 0 or fps_val > 120:
        fps_val = 30.0

    last_post_time = 0.0
    last_posted_count = 0
    prev_frame_time = time.time()
    current_fps = fps_val

    # Velocity tracking history for movement anomaly detection
    track_positions = {}  # {track_id: (x, y, timestamp)}
    rapid_movement_detected = False

    loop_video = (not is_webcam) and (not args.no_loop)

    print("\n[+] Starting live vision analysis loop. Press 'q' or 'ESC' in GUI to quit.\n")

    try:
        while True:
            ret, frame = cap.read()

            if not ret:
                if loop_video:
                    cap.set(cv2.CAP_PROP_POS_FRAMES, 0)
                    continue
                else:
                    print("[*] Video source reached end of stream.")
                    break

            # Calculate actual processing FPS
            now = time.time()
            dt = now - prev_frame_time
            if dt > 0:
                current_fps = 0.9 * current_fps + 0.1 * (1.0 / dt)
            prev_frame_time = now

            # Run YOLO Detection / Tracking (Class 0 = person)
            if not args.no_track:
                results = model.track(
                    frame,
                    persist=True,
                    classes=[0],
                    conf=args.conf,
                    verbose=False,
                    tracker="bytetrack.yaml"
                )
            else:
                results = model(
                    frame,
                    classes=[0],
                    conf=args.conf,
                    verbose=False
                )

            person_count = 0
            current_velocities = []

            for result in results:
                if result.boxes is not None:
                    person_count = len(result.boxes)
                    for box in result.boxes:
                        x1, y1, x2, y2 = map(int, box.xyxy[0])
                        cx, cy = (x1 + x2) // 2, (y1 + y2) // 2
                        conf = float(box.conf[0]) if box.conf is not None else 0.0
                        track_id = int(box.id[0]) if (box.id is not None and len(box.id) > 0) else None

                        # Track velocity / anomaly
                        if track_id is not None:
                            if track_id in track_positions:
                                px, py, pt = track_positions[track_id]
                                p_dt = now - pt
                                if 0.01 < p_dt < 1.0:
                                    speed = ((cx - px)**2 + (cy - py)**2)**0.5 / p_dt
                                    current_velocities.append(speed)
                            track_positions[track_id] = (cx, cy, now)

                        # Draw bounding box on frame
                        box_color = (0, 255, 120)  # Green
                        cv2.rectangle(frame, (x1, y1), (x2, y2), box_color, 2)
                        label = f"#{track_id} {conf:.2f}" if track_id is not None else f"{conf:.2f}"
                        cv2.rectangle(frame, (x1, max(0, y1 - 18)), (x1 + len(label) * 9 + 6, y1), box_color, -1)
                        cv2.putText(frame, label, (x1 + 3, max(12, y1 - 4)),
                                    cv2.FONT_HERSHEY_SIMPLEX, 0.45, (0, 0, 0), 1)

            # Cleanup stale tracks
            if len(track_positions) > 200:
                cutoff = now - 5.0
                track_positions = {k: v for k, v in track_positions.items() if v[2] > cutoff}

            # Movement Anomaly Detection (High average pixel velocity)
            if current_velocities:
                avg_speed = sum(current_velocities) / len(current_velocities)
                rapid_movement_detected = avg_speed > 380.0  # Fast rush velocity threshold
            else:
                rapid_movement_detected = False

            # Crowd Density Calculation
            crowd_density = round(min(100.0, (person_count / max(1, args.capacity)) * 100.0), 1)

            # Temporal Surge Detection (Compare with count at last telemetry post)
            surge_detected = (person_count - last_posted_count) >= args.surge_threshold

            # Compute Risk Level & Risk Score
            risk_level, risk_score = calculate_risk(
                crowd_density,
                surge_detected,
                rapid_movement_detected
            )

            # Render Tactical HUD onto the frame
            draw_hud(
                frame=frame,
                person_count=person_count,
                density=crowd_density,
                risk_level=risk_level,
                risk_score=risk_score,
                surge_detected=surge_detected,
                movement_anomaly=rapid_movement_detected,
                fps=current_fps,
                location_name=args.location_name
            )

            # Push encoded frame & live stats to MJPEG server buffer
            if not args.no_stream:
                ret_enc, buffer = cv2.imencode('.jpg', frame, [cv2.IMWRITE_JPEG_QUALITY, 80])
                if ret_enc:
                    with frame_lock:
                        latest_frame_jpeg = buffer.tobytes()
                        latest_stats["person_count"] = person_count
                        latest_stats["crowd_density"] = crowd_density
                        latest_stats["risk_score"] = risk_score
                        latest_stats["risk_level"] = risk_level
                        latest_stats["surge_detected"] = surge_detected
                        latest_stats["movement_anomaly"] = rapid_movement_detected
                        latest_stats["fps"] = round(current_fps, 1)
                        latest_stats["location_id"] = args.location_id

            # OpenCV GUI Window (if not headless)
            if not args.headless:
                cv2.imshow("CrowdGuard - Real-Time YOLO Vision Stream", frame)
                key = cv2.waitKey(1) & 0xFF
                if key in [ord("q"), 27]:  # 'q' or ESC
                    print("\n[*] Quit key pressed. Shutting down vision pipeline.")
                    break

            # Telemetry Transmission to Backend (Throttled by interval)
            if now - last_post_time >= args.interval:
                last_post_time = now
                last_posted_count = person_count

                payload = {
                    "locationId": args.location_id,
                    "crowdCount": person_count,
                    "crowdDensity": crowd_density,
                    "surgeDetected": surge_detected,
                    "movementAnomaly": rapid_movement_detected,
                    "riskScore": risk_score,
                    "riskLevel": risk_level,
                }

                try:
                    res = requests.post(args.backend_url, json=payload, timeout=2.5)
                    status_icon = "🟢" if res.status_code == 200 else "🟡"
                    print(
                        f"{status_icon} [{datetime.now().strftime('%H:%M:%S')}] "
                        f"Loc {args.location_id} | People: {person_count:2d} | "
                        f"Density: {crowd_density:5.1f}% | Risk: {risk_level:8s} ({risk_score:4.1f}) | "
                        f"Surge: {str(surge_detected):5s} | HTTP {res.status_code}"
                    )
                except requests.exceptions.ConnectionError:
                    print(
                        f"🔴 [{datetime.now().strftime('%H:%M:%S')}] Backend unavailable at {args.backend_url} "
                        f"(People: {person_count}, Density: {crowd_density}%, Risk: {risk_level})"
                    )
                except requests.exceptions.RequestException as e:
                    print(f"⚠️ [{datetime.now().strftime('%H:%M:%S')}] Telemetry POST error: {e}")

    except KeyboardInterrupt:
        print("\n[*] Interrupted by user. Exiting gracefully.")
    finally:
        cap.release()
        if not args.headless:
            cv2.destroyAllWindows()
        print("[+] Vision stream stopped. Resources released successfully.")


if __name__ == "__main__":
    main()