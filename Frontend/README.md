# 🛡️ CrowdGuard AI — Real-Time Public Safety & Crowd Surge Management System

[![Problem Code](https://img.shields.io/badge/Problem%20Code-RIH--PS--015-blue.svg)](https://github.com)
[![Theme](https://img.shields.io/badge/Theme-Disaster%20Management-emerald.svg)](https://github.com)
[![React](https://img.shields.io/badge/React-18.3.1-61dafb.svg?logo=react)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5.3%20(Strict)-3178c6.svg?logo=typescript)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.4.3-646cff.svg?logo=vite)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3.4.1-38b2ac.svg?logo=tailwind-css)](https://tailwindcss.com/)
[![SignalR](https://img.shields.io/badge/SignalR-%40microsoft%2Fsignalr-512bd4.svg?logo=dotnet)](https://dotnet.microsoft.com/apps/aspnet/signalr)
[![AI Assistant](https://img.shields.io/badge/AI%20Assistant-Interactive%20Chatbot-cyan.svg)](https://github.com)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

> **CrowdGuard AI** is a production-grade, real-time AI-based crowd monitoring and public safety surveillance command center built for disaster prevention, stampede mitigation, and emergency response across transit hubs, stadium concourses, and public gathering zones.

---

## 📌 Problem Statement & Context
- **Problem Code**: `RIH-PS-015`
- **Theme**: Disaster Management / Public Safety
- **Core Objective**: Prevent crowd crush catastrophes, detect abnormal bi-directional movement turbulence, calculate explainable risk scores (XAI), and empower safety personnel with zero-latency, human-in-the-loop alert authorization.
- **Access Flow**: **Zero Login Required**. Opens directly into the active monitoring command center for instant situational awareness.

```
┌─────────────────────────────────────────────────────────────┐
│                        START SCREEN                         │
│   "CROWDGUARD AI" · SYSTEM READY · [ START MONITORING ]     │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                    MONITORING DASHBOARD                     │
│  ├── Live CCTV / Webcam Stream with YOLOv8 Vision AI       │
│  ├── SignalR Real-Time Telemetry & Area Trend Graph         │
│  ├── Facility Gate Map (Deterministic Grid for Null GPS)    │
│  ├── 4-Zone Thermal Heatmap Density Matrix                  │
│  ├── Explainable AI (XAI) Multi-Factor Risk Calculation     │
│  ├── Human-in-the-Loop Active Safety Alerts (Acknowledge)   │
│  ├── Public Safety Incident Log (Resolve Active Incidents)  │
│  ├── Live SQL Server CrowdReading Schema Inspector          │
│  └── 🤖 Interactive AI Assistant Chatbot (Floating Widget)  │
└─────────────────────────────────────────────────────────────┘
```

---

## 🤖 Interactive AI Chatbot & Architecture Guide

CrowdGuard AI features an **Integrated Interactive AI Assistant** accessible from any screen via the floating bottom-right launcher.

### What the AI Assistant Does:
1. **Feature Explanations**: Details any system capability (YOLOv8 vision pipeline, SignalR telemetry loop, SVG mapping, Thermal Heatmap).
2. **Mathematical Model Transparency**: Explains the exact weights and equations behind the Explainable AI (XAI) multi-factor risk model.
3. **Live Gate Telemetry Queries**: Inquires live counts, densities, and surge states for Gate 1 through Gate 4 in real-time.
4. **Natural Language Scenario Execution**: Tell the chatbot to *"Trigger a crowd surge"* or *"Simulate critical emergency"* and it will execute the simulation directly with one click!
5. **Architectural & Schema Q&A**: Answers technical questions regarding the SQL Server tables, DTO contracts, and operational scope boundaries.

---

## ⚡ Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend Framework** | **React 18 (TypeScript Strict)** | Modern component hierarchy with 0 `any` types |
| **Build Tool** | **Vite 6** | Ultra-fast HMR and optimized production bundling |
| **Styling & UI** | **Tailwind CSS + Glassmorphism** | Responsive cybernetic Dark & Frosted Light themes |
| **Real-Time Transport** | **@microsoft/signalr** | Bi-directional WebSocket hub with `MockHubConnection` fallback |
| **Data Visualization** | **Recharts** | Rolling multi-series Area & Line telemetry graphs |
| **Spatial Mapping** | **Custom Interactive SVG Engine** | Architectural concourse map with deterministic null-GPS fallback |
| **Vision Detection** | **Simulated YOLOv8 + Canvas Engine**| Real-time bounding box inference, tracking IDs, and velocity tags |
| **Audio Synthesizer** | **Web Audio API** | Zero-dependency procedural synthesis for CRITICAL, HIGH & NORMAL alerts |
| **AI Assistant** | **Custom Contextual Engine** | In-browser NLP assistant with live telemetry awareness & scenario actions |
| **REST API Client** | **Axios (Typed Client Wrappers)** | Full CRUD communication with backend endpoints |

---

## 🧠 Explainable AI (XAI) Risk Model

Risk scores are not opaque black boxes. Every telemetry point calculates a transparent multi-factor aggregation persisted in the SQL Server `RiskEvents` table:

$$\text{FinalRiskScore} = \text{DensityScore}(40\%) + \text{SurgeScore}(25\%) + \text{MovementScore}(20\%) + \text{CapacityScore}(15\%)$$

### Risk Score Categorization:
- **`0.0 – 39.9` (NORMAL)**: Green status, laminar flow, normal flux.
- **`40.0 – 59.9` (MODERATE)**: Amber status, elevated density, monitoring caution.
- **`60.0 – 84.9` (HIGH)**: Orange status, density $> 60\%$, automatically raises a **PENDING Alert**.
- **`85.0 – 100.0` (CRITICAL)**: Red status, extreme compression, triggers procedural audio sirens and emergency response protocols.

---

## 🚨 Human-in-the-Loop Incident Lifecycle

CrowdGuard AI guarantees that safety alerts **never auto-dismiss**. Personnel must actively acknowledge and resolve incidents:

```mermaid
stateDiagram-v2
    [*] --> TelemetryExceeded: Density > 60% OR Sudden Surge
    TelemetryExceeded --> PendingAlert: System generates AlertDto (Status: PENDING)
    PendingAlert --> AudioSirens: Triggers Web Audio Synthesizer
    PendingAlert --> ActiveIncident: Safety Officer clicks [ ACKNOWLEDGE ALERT ]
    ActiveIncident --> ResolvedIncident: Ground Units secure zone & click [ RESOLVE INCIDENT ]
    ResolvedIncident --> [*]: Status marked RESOLVED, Surge flags reset
```

1. **Safety Threshold Exceeded**: Density $\ge 60\%$ or sudden velocity surge creates an `Alert` (`PENDING`).
2. **Personnel Acknowledgment**: Officer clicks **`[ ACKNOWLEDGE ALERT ]`**, which:
   - Updates Alert status to `ACKNOWLEDGED`.
   - Creates an official row in `Incidents` table with status **`ACTIVE`** and code `CG-00N`.
3. **Incident Resolution**: Once safety teams secure the location, clicking **`[ RESOLVE INCIDENT ]`** transitions status to **`RESOLVED`** and normalizes gate telemetry.

---

## 🗄️ SQL Server Database Schema

The frontend types (`src/types/contracts.ts`) strictly mirror the backend database schema:

```sql
CREATE DATABASE CrowdGuardAI;
GO
USE CrowdGuardAI;
GO

-- 1. Monitored Facility Locations
CREATE TABLE Locations (
    LocationId INT PRIMARY KEY IDENTITY(1,1),
    LocationName NVARCHAR(100) NOT NULL,
    ZoneCapacity INT NOT NULL DEFAULT 1000,
    Latitude FLOAT NULL,
    Longitude FLOAT NULL
);

-- 2. Real-Time Crowd Telemetry Stream
CREATE TABLE CrowdReadings (
    ReadingId BIGINT PRIMARY KEY IDENTITY(1,1),
    LocationId INT FOREIGN KEY REFERENCES Locations(LocationId),
    CrowdCount INT NOT NULL,
    CrowdDensity FLOAT NOT NULL,
    SurgeDetected BIT NOT NULL DEFAULT 0,
    MovementAnomaly BIT NOT NULL DEFAULT 0,
    RiskScore FLOAT NOT NULL,
    RiskLevel NVARCHAR(20) NOT NULL,
    AlertStatus NVARCHAR(20) NOT NULL DEFAULT 'NONE',
    Timestamp DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);

-- 3. Safety Alerts
CREATE TABLE Alerts (
    AlertId INT PRIMARY KEY IDENTITY(1,1),
    LocationId INT FOREIGN KEY REFERENCES Locations(LocationId),
    ReadingId BIGINT FOREIGN KEY REFERENCES CrowdReadings(ReadingId),
    RiskLevel NVARCHAR(20) NOT NULL,
    RiskScore FLOAT NOT NULL,
    Reason NVARCHAR(255) NOT NULL,
    Status NVARCHAR(20) NOT NULL DEFAULT 'PENDING', -- PENDING | ACKNOWLEDGED | RESOLVED
    CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    AcknowledgedAt DATETIME2 NULL
);

-- 4. Public Safety Incidents
CREATE TABLE Incidents (
    IncidentId INT PRIMARY KEY IDENTITY(1,1),
    IncidentCode NVARCHAR(20) NOT NULL, -- e.g. CG-001
    LocationId INT FOREIGN KEY REFERENCES Locations(LocationId),
    AlertId INT FOREIGN KEY REFERENCES Alerts(AlertId),
    RiskLevel NVARCHAR(20) NOT NULL,
    Status NVARCHAR(20) NOT NULL DEFAULT 'ACTIVE', -- ACTIVE | RESOLVED (2 States Only)
    CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    ResolvedAt DATETIME2 NULL
);

-- 5. Explainable AI Risk Events
CREATE TABLE RiskEvents (
    RiskEventId BIGINT PRIMARY KEY IDENTITY(1,1),
    LocationId INT FOREIGN KEY REFERENCES Locations(LocationId),
    DensityScore FLOAT NOT NULL,
    SurgeScore FLOAT NOT NULL,
    MovementScore FLOAT NOT NULL,
    ZoneCapacityScore FLOAT NOT NULL,
    FinalRiskScore FLOAT NOT NULL,
    Timestamp DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);
```

---

## 🎮 Interactive Hackathon Demo Scenarios

The command center includes one-click simulation triggers (available via UI buttons or directly through the AI Chatbot):

| Button | Simulated State | Telemetry Values | System Response |
| :--- | :--- | :--- | :--- |
| **`[ NORMAL CROWD ]`** | Baseline safe flux | Count: `120 ppl`, Density: `12%` | Green telemetry, Status: `NONE` |
| **`[ HIGH DENSITY ]`** | Elevated crowd congestion | Count: `640 ppl`, Density: `64%` | Amber warning, generates `PENDING` Alert |
| **`[ CROWD SURGE ]`** | Rapid influx burst | Ramp: `260 → 540 → 840 ppl` | `SURGE` & `ANOMALY` flags active, audible tone |
| **`[ CRITICAL ALERT ]`** | Hazardous crowd compression | Count: `940 ppl`, Density: `94%` | Audio sirens, active alert card, full Acknowledge $\rightarrow$ Resolve lifecycle |

---

## 🚀 Getting Started & Local Development

### 1. Prerequisites
- **Node.js** `v18.0.0` or higher
- **npm** `v9.0.0` or higher

### 2. Installation
```bash
# Navigate to the frontend project directory
cd CrowdGuard/Frontend

# Install all dependencies
npm install
```

### 3. Running the Development Server
```bash
npm run dev
```
Open your browser and navigate to:
```
http://localhost:5173/
```

### 4. Building for Production
```bash
npm run build
```

---

## 🏆 Hackathon Evaluator Checklist

- [x] **No Login Screen**: Opens directly to Start Screen with `[ START MONITORING ]` button.
- [x] **Interactive AI Assistant**: Live floating chatbot explaining features and triggering scenarios.
- [x] **Real-Time SignalR Updates**: Instant updates every 2.5s and live on scenario trigger.
- [x] **YOLO Vision AI Feed**: Live pedestrian tracking boxes, confidence, velocity tags, and CCTV mode switch.
- [x] **Multi-Series Recharts Graph**: Rolling crowd count & density curves with safety limit marker.
- [x] **Nullable GPS Spatial Map**: Architectural facility SVG layout with deterministic gate positioning.
- [x] **Explainable AI (XAI)**: Density (40%), Surge (25%), Movement (20%), and Capacity (15%) breakdown.
- [x] **Human-in-the-Loop Workflow**: Alert Acknowledgment $\rightarrow$ Incident Creation (`ACTIVE`) $\rightarrow$ Resolution (`RESOLVED`).
- [x] **Mandatory SQL Schema Inspector**: Formatted JSON schema validator for `CrowdReadings`.
- [x] **Procedural Audio Synthesizer**: Web Audio API sirens and alerts with mute controls.
- [x] **Dual-Theme Support**: Flawless switching between Cyberpunk Dark and Clean Frosted Light modes.
- [x] **Strict TypeScript**: 100% type safety with zero `any` types.

---

## 📜 License
Distributed under the MIT License. Built for the Disaster Management Hackathon (`Problem Code: RIH-PS-015`).

