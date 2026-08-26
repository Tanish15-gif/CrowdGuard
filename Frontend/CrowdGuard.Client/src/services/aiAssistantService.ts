import {
  CrowdReadingDto,
  Location,
  AlertDto,
  IncidentDto,
  ScenarioKind,
} from "../types/contracts";

export interface ChatMessage {
  id: string;
  sender: "user" | "assistant";
  text: string;
  timestamp: string;
  actionButton?: {
    label: string;
    scenario: ScenarioKind;
  };
  quickSuggestions?: string[];
}

export interface AssistantContext {
  locations: Location[];
  selectedLocationId: number;
  selectedLocation?: Location;
  selectedReading?: CrowdReadingDto;
  pendingAlerts: AlertDto[];
  incidents: IncidentDto[];
}

export class AIAssistantService {
  /**
   * Generates a context-rich, intelligent response to user queries without emojis.
   */
  public static generateResponse(
    query: string,
    context: AssistantContext,
  ): {
    text: string;
    actionButton?: { label: string; scenario: ScenarioKind };
    quickSuggestions?: string[];
  } {
    const q = query.toLowerCase().trim();

    // 1. Live Telemetry / Zone Status
    if (
      q.includes("current status") ||
      q.includes("how is") ||
      q.includes("telemetry") ||
      q.includes("zone 1") ||
      q.includes("zone 2") ||
      q.includes("zone 3") ||
      q.includes("zone 4") ||
      q.includes("gate") ||
      q.includes("live data")
    ) {
      const loc = context.selectedLocation || context.locations[0];
      const reading = context.selectedReading;
      const count = reading?.crowdCount ?? 0;
      const density = reading?.crowdDensity ?? 0.0;
      const riskLevel = reading?.riskLevel ?? "NORMAL";
      const riskScore = reading?.riskScore ?? 0.0;

      return {
        text:
          `**Live Telemetry for ${loc?.locationName.replace(/Gate/gi, "Zone") || "Monitored Zone"}**:\n\n` +
          `• **Current Crowd Count**: \`${count}\` people (Capacity: \`${loc?.zoneCapacity || 1000}\` max)\n` +
          `• **Crowd Density Rate**: \`${density}%\` (Safety threshold: \`60%\`)\n` +
          `• **Risk Score**: \`${riskScore} / 100\` (${riskLevel})\n` +
          `• **Surge State**: ${reading?.surgeDetected ? "**SURGE ACTIVE**" : "Clear (Normal flux)"}\n` +
          `• **Flow Anomaly**: ${reading?.movementAnomaly ? "**Turbulent Movement**" : "Laminar Flow"}\n\n` +
          `Data is streamed with sub-second latency via ASP.NET Core SignalR hub.`,
        quickSuggestions: [
          "Explain XAI Risk Formula",
          "Trigger Surge Scenario",
          "How do alerts work?",
        ],
      };
    }

    // 2. Explainable AI (XAI) Formula & Calculation
    if (
      q.includes("xai") ||
      q.includes("risk formula") ||
      q.includes("algorithm") ||
      q.includes("math") ||
      q.includes("calculate risk") ||
      q.includes("explainable")
    ) {
      return {
        text:
          `**Explainable AI (XAI) Multi-Factor Risk Calculation**\n\n` +
          `CrowdGuard calculates risk scores via transparent, multi-factor aggregation persisted in the SQL Server \`RiskEvents\` table:\n\n` +
          `$$\\text{FinalRiskScore} = \\text{Density}(40\\%) + \\text{Surge}(25\\%) + \\text{Movement}(20\\%) + \\text{Capacity}(15\\%)\$$\n\n` +
          `**Factor Weights Breakdown**:\n` +
          `1. **Crowd Density (40%)**: Ratio of detected persons to physical zone area.\n` +
          `2. **Surge Velocity (25%)**: Rate-of-change of inbound pedestrian flow velocity.\n` +
          `3. **Movement Turbulence (20%)**: Counter-flow and abnormal velocity vector anomalies.\n` +
          `4. **Capacity Saturation (15%)**: Real-time load against venue structural threshold.\n\n` +
          `**Score Categories**:\n` +
          `• \`0.0 - 39.9\`: **NORMAL** (Safe)\n` +
          `• \`40.0 - 59.9\`: **MODERATE** (Monitoring caution)\n` +
          `• \`60.0 - 84.9\`: **HIGH** (Pending alert generated)\n` +
          `• \`85.0 - 100.0\`: **CRITICAL** (Emergency sirens & incident lifecycle triggered)`,
        quickSuggestions: [
          "Show Database Schema",
          "Trigger Critical Alert",
          "How does YOLO Vision work?",
        ],
      };
    }

    // 3. Vision AI / YOLO Detection
    if (
      q.includes("yolo") ||
      q.includes("vision") ||
      q.includes("camera") ||
      q.includes("detection") ||
      q.includes("webcam") ||
      q.includes("cctv")
    ) {
      return {
        text:
          `**YOLO11 Vision & Tracking Pipeline**\n\n` +
          `• **Architecture**: Standalone Python service running \`YOLO11s\` + \`ByteTrack\` multi-object tracking.\n` +
          `• **Object Filter**: Class 0 (\`person\` class only).\n` +
          `• **Features**: Centroid tracking IDs, velocity calculation, rapid movement detection, and temporal crowd surge measurement.\n` +
          `• **Browser Fallback**: In-browser TensorFlow.js COCO-SSD detection for local webcam mode.\n` +
          `• **Streaming**: Sub-second MJPEG stream with tactical HUD overlay at \`http://localhost:5000/video_feed\`.`,
        quickSuggestions: [
          "How does SignalR work?",
          "What is the Incident Lifecycle?",
          "Show Spatial Zone Map",
        ],
      };
    }

    // 4. SignalR Real-Time Telemetry
    if (
      q.includes("signalr") ||
      q.includes("realtime") ||
      q.includes("real-time") ||
      q.includes("websocket") ||
      q.includes("latency") ||
      q.includes("hub")
    ) {
      return {
        text:
          `**Real-Time SignalR Hub Architecture**\n\n` +
          `CrowdGuard communicates over an ASP.NET Core SignalR hub (\`/crowdHub\`) providing sub-second bi-directional WebSocket streaming without polling:\n\n` +
          `**Hub Event Subscriptions**:\n` +
          `• \`onCrowdUpdate\`: Pushes real-time continuous telemetry per zone.\n` +
          `• \`onNewAlert\`: Dispatches pending alerts when safety limits are exceeded.\n` +
          `• \`onAlertAcknowledged\`: Syncs operator authorization across all connected clients.\n` +
          `• \`onIncidentCreated\`: Emits new official \`ACTIVE\` incident record.\n` +
          `• \`onIncidentResolved\`: Confirms zone stabilization and updates incident status to \`RESOLVED\`.\n\n` +
          `Directly integrated with EF Core and SQL Server persistence.`,
        quickSuggestions: [
          "Show Database Schema",
          "Trigger Crowd Surge",
          "Explain XAI Risk Formula",
        ],
      };
    }

    // 5. Incident Lifecycle & Human-in-the-Loop
    if (
      q.includes("incident") ||
      q.includes("alert") ||
      q.includes("human in the loop") ||
      q.includes("lifecycle") ||
      q.includes("acknowledge") ||
      q.includes("resolve")
    ) {
      return {
        text:
          `**Human-in-the-Loop Incident Lifecycle**\n\n` +
          `To prevent false automated lockdowns and ensure safety compliance, alerts **never auto-dismiss**:\n\n` +
          `1. **Threshold Exceeded**: Density $\\ge 60\\%$ or sudden velocity surge creates an \`Alert\` (Status: \`PENDING\`).\n` +
          `2. **Personnel Authorization**: Safety officer clicks **\`[ ACKNOWLEDGE ALERT ]\`**.\n` +
          `   • Alert status transitions to \`ACKNOWLEDGED\`.\n` +
          `   • Automatically creates an official record in \`Incidents\` with status **\`ACTIVE\`** (\`CG-00N\`).\n` +
          `3. **Ground Resolution**: Once safety teams secure the corridor, clicking **\`[ RESOLVE INCIDENT ]\`** marks the incident **\`RESOLVED\`** and resets surge flags.`,
        quickSuggestions: [
          "Trigger Critical Alert",
          "Show In-Scope vs Out-of-Scope",
          "Explain Spatial Zone Map",
        ],
      };
    }

    // 6. Database Schema
    if (
      q.includes("schema") ||
      q.includes("database") ||
      q.includes("sql") ||
      q.includes("tables") ||
      q.includes("sql server")
    ) {
      return {
        text:
          `**SQL Server Database Architecture (\`CrowdGuardAI\`)**\n\n` +
          `The system relies on 5 normalized tables with strict TypeScript DTO contracts:\n\n` +
          `1. **\`Locations\`**: LocationId, LocationName, ZoneCapacity (1000), Latitude/Longitude (Nullable).\n` +
          `2. **\`CrowdReadings\`**: ReadingId, LocationId, CrowdCount, Density, SurgeDetected, MovementAnomaly, RiskScore, RiskLevel, AlertStatus, Timestamp.\n` +
          `3. **\`Alerts\`**: AlertId, LocationId, ReadingId, RiskLevel, RiskScore, Reason, Status (\`PENDING\` | \`ACKNOWLEDGED\` | \`RESOLVED\`).\n` +
          `4. **\`Incidents\`**: IncidentId, IncidentCode (\`CG-001\`), LocationId, AlertId, Status (\`ACTIVE\` | \`RESOLVED\` — 2 States Only).\n` +
          `5. **\`RiskEvents\`**: RiskEventId, LocationId, DensityScore, SurgeScore, MovementScore, ZoneCapacityScore, FinalRiskScore.`,
        quickSuggestions: [
          "Explain XAI Risk Formula",
          "What are In-Scope Features?",
          "Trigger High Density",
        ],
      };
    }

    // 7. Spatial Zone Map & Null GPS Fallback
    if (
      q.includes("map") ||
      q.includes("spatial") ||
      q.includes("gps") ||
      q.includes("fallback") ||
      q.includes("zone map") ||
      q.includes("concourse")
    ) {
      return {
        text:
          `**Spatial Facility Map & Deterministic GPS Fallback**\n\n` +
          `• In real-world venues, GPS coordinates inside indoor concourses are often \`NULL\` in the database.\n` +
          `• When Latitude/Longitude are \`null\`, CrowdGuard falls back to a **deterministic architectural venue grid layout** rather than failing or dropping pins.\n` +
          `• Zone nodes pulse with live risk status colors (Green, Amber, Orange, Red) and connect to prioritized evacuation corridors.`,
        quickSuggestions: [
          "Show Heatmap Details",
          "Explain YOLO Vision",
          "How do alerts work?",
        ],
      };
    }

    // 8. Operational Scope
    if (
      q.includes("scope") ||
      q.includes("boundary") ||
      q.includes("out of scope") ||
      q.includes("in scope") ||
      q.includes("features")
    ) {
      return {
        text:
          `**Operational Scope & Boundaries**\n\n` +
          `**In-Scope Capabilities**:\n` +
          `• Real-time crowd count and density telemetry via SignalR WebSocket hub\n` +
          `• Edge YOLO person detection canvas overlay with live tracking\n` +
          `• Explainable AI (XAI) multi-factor risk score calculation\n` +
          `• Human-in-the-loop alert acknowledgment and incident resolution\n` +
          `• Deterministic architectural spatial fallback for nullable GPS coordinates\n` +
          `• Dual-theme support (Dark Command Center & Frosted Light)\n\n` +
          `**Explicitly Out-of-Scope**:\n` +
          `• User authentication / session gating (Direct Public Safety Access)\n` +
          `• Facial recognition or individual biometric tracking (Privacy preserved)\n` +
          `• Automated mechanical turnstile lockdown (Requires human authorization)\n` +
          `• Direct long-term DVR video archive storage`,
        quickSuggestions: [
          "Explain XAI Risk Formula",
          "Trigger Critical Alert",
          "Show Database Schema",
        ],
      };
    }

    // 9. Scenario Triggers
    if (q.includes("surge") || q.includes("trigger surge")) {
      return {
        text: `**Crowd Surge Influx Scenario Triggered**\n\nSimulating a sudden rush of pedestrians entering the concourse. Density will rapidly ramp from 260 → 540 → 840 people, activating the \`SURGE\` and \`MOVEMENT ANOMALY\` flags.`,
        actionButton: {
          label: "Run Crowd Surge Simulation",
          scenario: "surge",
        },
      };
    }

    if (
      q.includes("critical") ||
      q.includes("emergency") ||
      q.includes("trigger critical")
    ) {
      return {
        text: `**Critical Safety Emergency Scenario**\n\nSimulating extreme crowd compression (>90% capacity). This will trigger procedural Web Audio sirens, high-priority alert cards, and require human-in-the-loop acknowledgment to create an active incident.`,
        actionButton: {
          label: "Trigger Critical Emergency",
          scenario: "critical",
        },
      };
    }

    if (
      q.includes("high") ||
      q.includes("density") ||
      q.includes("high density")
    ) {
      return {
        text: `**High Crowd Density Scenario**\n\nSimulating 640 people (64% density). This crosses the 60% safety threshold and raises an active pending alert for supervisor acknowledgment.`,
        actionButton: {
          label: "Run High Density Simulation",
          scenario: "high",
        },
      };
    }

    if (q.includes("normal") || q.includes("reset") || q.includes("clear")) {
      return {
        text: `**Normal Crowd Flux Scenario**\n\nResetting zone telemetry to baseline safe flux (120 people, 12% capacity, Status: NONE).`,
        actionButton: {
          label: "Set Normal Baseline",
          scenario: "normal",
        },
      };
    }

    // Default Fallback
    return {
      text:
        `**Welcome to CrowdGuard Assistant**\n\n` +
        `I am your interactive guide for this real-time crowd safety management prototype. Ask me about:\n\n` +
        `• **Features & Architecture**: YOLO11 Vision, SignalR Telemetry, SVG Zone Map, Thermal Heatmap\n` +
        `• **Mathematical Logic**: Explainable AI (XAI) multi-factor risk formula\n` +
        `• **Governance**: Human-in-the-loop alert & incident resolution lifecycle\n` +
        `• **Database**: Exact SQL Server schema & DTO contracts\n` +
        `• **Interactive Demo**: Trigger Normal, High Density, Surge, or Critical scenarios!`,
      quickSuggestions: [
        "Explain XAI Risk Formula",
        "How does YOLO Vision work?",
        "How does SignalR Hub work?",
        "Trigger Crowd Surge Simulation",
        "What is in scope vs out of scope?",
      ],
    };
  }
}
