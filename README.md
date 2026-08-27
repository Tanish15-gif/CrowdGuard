# CrowdGuard - Real-Time Crowd Safety & Public Safety Management

[![.NET 10](https://img.shields.io/badge/.NET-10.0-512BD4?style=flat-square&logo=dotnet&logoColor=white)](https://dotnet.microsoft.com/)
[![C#](https://img.shields.io/badge/C%23-13.0-239120?style=flat-square&logo=csharp&logoColor=white)](https://learn.microsoft.com/en-us/dotnet/csharp/)
[![Microsoft SQL Server](https://img.shields.io/badge/SQL%20Server-2022-CC2927?style=flat-square&logo=microsoftsqlserver&logoColor=white)](https://www.microsoft.com/sql-server)
[![Entity Framework Core](https://img.shields.io/badge/EF%20Core-10.0-512BD4?style=flat-square&logo=dotnet&logoColor=white)](https://learn.microsoft.com/en-us/ef/core/)
[![SignalR](https://img.shields.io/badge/SignalR-Real--Time-512BD4?style=flat-square&logo=dotnet&logoColor=white)](https://dotnet.microsoft.com/apps/aspnet/signalr)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](<https://img.shields.io/badge/TypeScript-5.7%20(Strict)-3178C6?style=flat-square&logo=typescript&logoColor=white>)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.1-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Python](https://img.shields.io/badge/Python-3.11-3776AB?style=flat-square&logo=python&logoColor=white)](https://www.python.org/)
[![OpenCV](https://img.shields.io/badge/OpenCV-4.8-5C3EE8?style=flat-square&logo=opencv&logoColor=white)](https://opencv.org/)
[![Ultralytics YOLO](https://img.shields.io/badge/YOLO-11s-111111?style=flat-square&logo=yolo&logoColor=white)](https://docs.ultralytics.com/)

---

## Project & Hackathon Information

| Parameter                   | Details                                       |
| :-------------------------- | :-------------------------------------------- |
| **Hackathon**               | **Rizvi Innovation Hackathon (RIH)**          |
| **Team Name**               | **T-Force**                                   |
| **Problem Code (PsCode)**   | **`RIH-PS-015`**                              |
| **Theme**                   | **Disaster Management**                       |
| **Problem Statement Title** | **AI-Based Crowd & Public Safety Management** |

### Team Members (Team T-Force)

| Name               | Role                                | Responsibilities                                                                            |
| :----------------- | :---------------------------------- | :------------------------------------------------------------------------------------------ |
| **Tanish Gupta**   | **Team Leader & Backend Architect** | Full Backend Engineering (.NET 10 Web API, SignalR Hub, EF Core, SQL Server, XAI Algorithm) |
| **Sangam Gupta**   | **Frontend Designer**               | UI/UX Architecture, Responsive Layouts & Tailwind Theme Design                              |
| **Yash Chavan**    | **Frontend Designer**               | Command Center Dashboards, Recharts Visualizations & Component Styling                      |
| **Jyoti Yadav**    | **Python & Vision Developer**       | YOLO11s Model Integration, ByteTrack Tracking Pipeline & Video Streaming                    |
| **Aman Yadav**     | **QA & System Tester**              | End-to-End Testing, API Validation & Latency Verification                                   |
| **Riyanshu Gupta** | **QA & System Tester**              | Scenario Simulation Testing, Threshold Evaluation & Edge Case QA                            |

---

## The Problem

Large public gatherings — transit concourses, stadium gates, pilgrimage routes, and public event plazas — can turn dangerous within minutes. Stampedes and crowd crushes occur not simply because overall venue attendance is high, but because local density builds up faster than manual observation can respond. By the time human personnel visually spot compression, the situation is frequently already critical.

Manual surveillance fails to scale across multi-camera facilities due to cognitive fatigue, limited attention span, and high reaction latency.

**CrowdGuard compresses the detection-to-alert loop from minutes to sub-second real-time** — translating live optical camera feeds into structured telemetry, running deterministic explainable risk modeling, and enforcing human-in-the-loop incident resolution before crowd conditions escalate into disaster.

---

## Architecture

```
Camera / Video Stream (CCTV / Webcam / MP4)
        │
        ▼
YOLO Person Detection & ByteTrack (Python 3.11 + OpenCV)
        │
        ▼
Crowd Analytics Engine (Count, Density %, Velocity, Sudden Surge Delta)
        │
        ▼
Explainable Risk Engine (Multi-Factor Weighted Scoring 0 - 100)
        │
        ▼  HTTP POST /api/crowd-readings (2s interval)
ASP.NET Core 10 Web API (C# Repository-Service Architecture)
        │
        ├──► Microsoft SQL Server (EF Core: CrowdReadings, RiskEvents, Alerts, Incidents)
        │
        ▼
SignalR Real-Time WebSocket Hub (/crowdHub)
        │
        ▼  Push updates instantly (0ms polling)
React 18 Command Center Dashboard (TypeScript Strict, Native Fetch, Recharts, SVG Spatial Map)
```

### Why This Shape?

- **Separation of Concerns:** The Python computer vision layer focuses strictly on frame-by-frame pedestrian detection and spatial kinematics. The ASP.NET Core backend owns all business logic, threshold evaluation, alert creation, and state lifecycle rules.
- **Centralized & Auditable Business Rules:** Alert thresholds and incident rules are governed in backend services, eliminating the need to modify or redeploy computer vision models when operational safety policies change.
- **Zero Polling Latency:** SignalR pushes database commits to all connected command center clients instantly over WebSockets, guaranteeing synchronized situational awareness across ground teams.

---

## Tech Stack

| Layer                   | Technology                                           | Role                                                                                          |
| :---------------------- | :--------------------------------------------------- | :-------------------------------------------------------------------------------------------- |
| **Vision & Tracking**   | Python 3.11, Ultralytics YOLO11s, OpenCV, ByteTrack  | Real-time person detection (`class=0`), multi-object tracking, and centroid velocity analysis |
| **Backend API**         | ASP.NET Core 10 (C#), REST API                       | Ingestion pipeline, business logic services, and entity lifecycle management                  |
| **Data Access**         | Entity Framework Core 10, Repository-Service Pattern | Generic and specialized repository layers with transaction safety                             |
| **Database**            | Microsoft SQL Server 2022                            | Relational store for zones, crowd telemetry, alerts, incidents, and XAI risk events           |
| **Real-Time Transport** | ASP.NET Core SignalR (`/crowdHub`)                   | Bi-directional WebSocket broadcasting for sub-second telemetry delivery                       |
| **Frontend Framework**  | React 18 (TypeScript Strict Mode), Vite 6            | High-performance modular command center UI with 0 `any` types                                 |
| **HTTP Client**         | Native Browser Fetch API (`src/services/api.ts`)     | Type-safe promise-based API communication against backend controllers                         |
| **Styling & Theme**     | Tailwind CSS 3.4, Custom CSS Variables               | Cybernetic glassmorphic Dark & Clean Frosted Light themes                                     |
| **Visualizations**      | Recharts, Custom Interactive SVG Engine              | Multi-series time-series trend curves and architectural zone coordinate maps                  |
| **In-Browser Vision**   | TensorFlow.js, COCO-SSD (`mobilenet_v2`)             | Client-side webcam detection fallback when running without the Python service                 |
| **Audio Synthesizer**   | Web Audio API                                        | Procedural dual-tone siren synthesis for HIGH and CRITICAL alerts                             |

---

## How It Actually Works — The Detection -> Alert Loop

### 1. Optical Detection & Tracking

Every incoming video frame is processed through YOLO11s filtering exclusively for human entities (`classes=[0]`). ByteTrack assigns unique tracking IDs across frames to measure spatial displacement and velocity vectors.

### 2. Live Density Computation

Density is calculated relative to the maximum safe capacity of the monitored zone:

$$\text{CrowdDensity (\%)} = \min\left(100.0, \frac{\text{CrowdCount}}{\text{ZoneCapacity}} \times 100.0\right)$$

### 3. Sudden Surge & Anomaly Detection

- **Temporal Surge:** If the net increase in person count between successive evaluation cycles satisfies $\Delta \text{Count} \ge 8\text{ persons}$, the system flags `SurgeDetected = true`.
- **Movement Anomaly:** If average pedestrian velocity exceeds $380\text{ px/s}$ or bi-directional counter-flows collide, `MovementAnomaly = true` is triggered.

### 4. Explainable Multi-Factor Risk Scoring (XAI)

Risk is never a black box. Each reading produces a fully inspectable, multi-variable score persisted to the `RiskEvents` table:

$$\text{FinalRiskScore} = \text{DensityScore}(40\%) + \text{SurgeScore}(25\%) + \text{MovementScore}(20\%) + \text{ZoneCapacityScore}(15\%)$$

```
DensityScore        = Round(CrowdDensity * 0.40)
SurgeScore          = SurgeDetected ? Round(20 + Min(RiskScore, 30) * 0.15) : 0
MovementScore       = MovementAnomaly ? Round(15 + Min(RiskScore, 25) * 0.10) : 0
ZoneCapacityScore   = Round((CrowdCount / ZoneCapacity) * 15)
```

### 5. Deterministic Threshold Logic

The alerting pipeline evaluates the risk score against strict operational bands:

| Risk Score     | Classification | Action Taken                                                                                                          |
| :------------- | :------------- | :-------------------------------------------------------------------------------------------------------------------- |
| `0.0 – 39.9`   | **NORMAL**     | Standard baseline flux. Status remains `NONE`.                                                                        |
| `40.0 – 59.9`  | **MODERATE**   | Elevated density. Visual cautionary indicators activated.                                                             |
| `60.0 – 84.9`  | **HIGH**       | Density $\ge 60\%$. Automatically generates a `PENDING` Alert.                                                        |
| `85.0 – 100.0` | **CRITICAL**   | Hazardous compression. Generates `PENDING` Alert + automatically escalates to an active `Incident` record (`CG-xxx`). |

### 6. Human-in-the-Loop Incident Lifecycle

Safety alerts **never auto-dismiss**. An operator must verify ground conditions:

```
[ Telemetry Exceeded ] ──► [ Alert Created: PENDING ] ──► [ Web Audio Siren Active ]
                                      │
                         Safety Officer clicks [ ACKNOWLEDGE ]
                                      │
                                      ▼
                        [ Alert: ACKNOWLEDGED ]
                        [ Incident Created: ACTIVE (CG-001) ]
                                      │
                         Ground Units Secure Zone & click [ RESOLVE ]
                                      │
                                      ▼
                        [ Incident: RESOLVED ]
                        [ Linked Alert: RESOLVED ]
```

1. **Threshold Exceeded:** Density $\ge 60\%$ or sudden surge writes an `Alert` (`PENDING`) to SQL Server.
2. **Operator Acknowledgment:** Personnel clicks **Acknowledge Alert**, transitioning status to `ACKNOWLEDGED` and auto-generating an official `Incident` record (`CG-xxx`) with status `ACTIVE`.
3. **Field Resolution:** Once ground units clear the congestion, clicking **Resolve Incident** marks the incident and its associated alert as `RESOLVED`.

### 7. Instant SignalR Broadcasting

Every state transition — telemetry ingestion, alert creation, operator acknowledgment, and incident resolution — triggers an immediate SignalR broadcast. Connected dashboards reflect changes within milliseconds without polling.

---

## Database Schema (Microsoft SQL Server)

The relational schema is organized into 5 normalized tables in the `CrowdGuardAI` database:

| Table Name          | Description                                                                                                     |
| :------------------ | :-------------------------------------------------------------------------------------------------------------- |
| **`Locations`**     | Monitored physical facility zones, structural capacity limits, and spatial coordinates.                         |
| **`CrowdReadings`** | Chronological real-time crowd telemetry readings (count, density %, surge, anomaly, risk).                      |
| **`Alerts`**        | Safety threshold alerts requiring human-in-the-loop verification (`PENDING`, `ACKNOWLEDGED`, `RESOLVED`).       |
| **`Incidents`**     | Formal public safety incident tracking codes (`CG-xxx`) with strict two-state lifecycle (`ACTIVE`, `RESOLVED`). |
| **`RiskEvents`**    | Explainable AI (XAI) multi-factor risk score breakdown records (Density, Surge, Movement, Capacity).            |

---

## Screenshots & Dashboard Previews

### Command Center Overview

![Command Center](docs/Dashboard.png)

---

## Setup & Run Instructions

### Prerequisites

- **.NET SDK 10.0+**
- **Node.js 18.0+** & **npm 9.0+**
- **Python 3.10+**
- **Microsoft SQL Server 2019+** (or SQL Server Express / LocalDB)

---

### 1. Database Setup

1. Open SQL Server Management Studio (SSMS) or Azure Data Studio.
2. Execute the database creation and table creation script shown in the [Database Schema](#database-schema-microsoft-sql-server) section above.
3. Configure the connection string in `Backend/CrowdGuard.Api/appsettings.json`:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=YOUR_SERVER_NAME;Database=CrowdGuardAI;Trusted_Connection=True;TrustServerCertificate=True"
  }
}
```

---

### 2. Backend API (.NET 10)

```bash
# Navigate to the backend API directory
cd Backend/CrowdGuard.Api

# Restore NuGet packages
dotnet restore

# Run the API server
dotnet run
```

- API Base URL: `http://localhost:5017`
- SignalR Hub: `http://localhost:5017/crowdHub`
- OpenAPI Specification: `http://localhost:5017/openapi/v1.json`

---

### 3. Frontend Client (React 18 + Vite)

```bash
# Navigate to the frontend directory
cd Frontend/CrowdGuard.Client

# Install NPM dependencies
npm install

# Start the Vite development server
npm run dev
```

- Web Dashboard URL: `http://localhost:5173`

#### Environment Configuration (`Frontend/CrowdGuard.Client/.env`)

```env
VITE_API_BASE_URL=http://localhost:5017/api
VITE_HUB_URL=http://localhost:5017/crowdHub
VITE_USE_MOCK=false
```

---

### 4. AI Vision Script (Python YOLO + MJPEG Streamer)

```bash
# Install required Python dependencies
pip install ultralytics opencv-python requests torch torchvision lapx

# Run detection against sample CCTV footage
python app.py --source videos/capture.mp4

# Or run live detection directly from local webcam
python app.py --source 0
```

- MJPEG Video Stream: `http://localhost:5000/video_feed`
- Real-Time JSON Telemetry: `http://localhost:5000/telemetry`
- Health Endpoint: `http://localhost:5000/health`

#### Python CLI Options

| Flag                | Default                                    | Description                                          |
| :------------------ | :----------------------------------------- | :--------------------------------------------------- |
| `-s`, `--source`    | `videos/capture.mp4`                       | Video file path or webcam index (`0`, `1`)           |
| `-m`, `--model`     | `yolo11s.pt`                               | Path to YOLO weights file                            |
| `--location-id`     | `1`                                        | Target `LocationId` in database                      |
| `--capacity`        | `40`                                       | Safe capacity threshold for density scaling          |
| `--backend-url`     | `http://localhost:5017/api/crowd-readings` | Backend REST endpoint for telemetry ingestion        |
| `--stream-port`     | `5000`                                     | Port for embedded HTTP MJPEG streaming server        |
| `--interval`        | `2.0`                                      | Telemetry HTTP POST frequency in seconds             |
| `--conf`            | `0.25`                                     | YOLO detection confidence threshold                  |
| `--surge-threshold` | `8`                                        | Net person increase required to flag surge           |
| `--headless`        | `False`                                    | Run in headless mode without local OpenCV GUI window |

---

## API & SignalR Specification

### REST Endpoints (ASP.NET Core API — Port 5017)

| Method  | Endpoint                                              | Description                                                                               |
| :------ | :---------------------------------------------------- | :---------------------------------------------------------------------------------------- |
| `POST`  | `/api/crowd-readings`                                 | Ingests new telemetry reading, calculates XAI, evaluates risk, emits SignalR events       |
| `GET`   | `/api/crowd-readings/latest?locationId={id}`          | Retrieves the single latest reading for a zone                                            |
| `GET`   | `/api/crowd-readings/recent?locationId={id}&count=30` | Retrieves chronological historical readings for charts                                    |
| `GET`   | `/api/locations`                                      | Retrieves all registered monitoring zones and capacities                                  |
| `GET`   | `/api/alerts?status={status}`                         | Retrieves safety alerts (filterable by `PENDING`, `ACKNOWLEDGED`, `RESOLVED`)             |
| `PATCH` | `/api/alerts/{id}`                                    | Acknowledges alert $\rightarrow$ creates `ACTIVE` incident $\rightarrow$ emits SignalR    |
| `GET`   | `/api/incidents`                                      | Retrieves public safety incidents log                                                     |
| `PATCH` | `/api/incidents/{id}/resolve`                         | Resolves incident $\rightarrow$ marks linked alert `RESOLVED` $\rightarrow$ emits SignalR |
| `GET`   | `/api/risk-events?locationId={id}`                    | Retrieves XAI multi-factor breakdown events                                               |

### SignalR WebSocket Events (`/crowdHub`)

| Event Name            | Direction                   | Payload Type      | Trigger                                         |
| :-------------------- | :-------------------------- | :---------------- | :---------------------------------------------- |
| `onCrowdUpdate`       | Server $\rightarrow$ Client | `CrowdReadingDto` | Telemetry posted to `/api/crowd-readings`       |
| `onNewAlert`          | Server $\rightarrow$ Client | `AlertDto`        | Reading classified as `HIGH` or `CRITICAL`      |
| `onAlertAcknowledged` | Server $\rightarrow$ Client | `AlertDto`        | Operator acknowledges a pending alert           |
| `onIncidentCreated`   | Server $\rightarrow$ Client | `IncidentDto`     | Alert acknowledged or `CRITICAL` reading logged |
| `onIncidentResolved`  | Server $\rightarrow$ Client | `IncidentDto`     | Incident marked resolved by operator            |

---

## License

This software and prototype were developed exclusively for demonstration, testing, and evaluation at the **Rizvi Innovation Hackathon (RIH)** by **Team T-Force** (`Problem Code: RIH-PS-015`). All rights reserved. Not permitted for unauthorized cloning, duplication, or redistribution. Refer to the [`LICENSE`](./LICENSE) file for complete terms.
