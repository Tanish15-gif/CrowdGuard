import React, { useState, useRef, useEffect } from "react";
import {
  Bot,
  Send,
  Sparkles,
  Trash2,
  ChevronDown,
  MessageSquare,
  AlertCircle,
  Activity,
  Layers,
} from "lucide-react";
import { useHub } from "../context/HubContext";
import { askGroq } from "@/services/aiChatApi";

interface ChatMessage {
  id: string;
  sender: "user" | "assistant";
  text: string;
  timestamp: string;
  isError?: boolean;
}

const QUICK_SUGGESTIONS = [
  "Explain XAI Risk Formula",
  "Summarize all zone statuses",
  "How does YOLO Vision work?",
  "Are there active safety alerts?",
  "How does SignalR Telemetry work?",
  "What is in-scope vs out-of-scope?",
];

// Rich text renderer for formatting assistant responses (bold, code, lists, math)
const renderFormattedText = (text: string) => {
  const lines = text.split("\n");

  return lines.map((line, lineIdx) => {
    // Check if line is a mathematical formula (e.g. $$ ... $$)
    if (line.trim().startsWith("$$") && line.trim().endsWith("$$")) {
      const formula = line.replace(/\$\$/g, "").trim();
      return (
        <div
          key={lineIdx}
          className="my-2 p-2.5 rounded-xl bg-teal-950/60 border border-teal-400/40 text-teal-200 font-mono text-xs font-bold leading-relaxed text-center shadow-inner"
        >
          {formula}
        </div>
      );
    }

    // Process inline formatting (**bold**, `code`)
    const parts = line.split(/(\*\*.*?\*\*|`.*?`)/g);

    const formattedParts = parts.map((part, pIdx) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong
            key={pIdx}
            className="font-extrabold text-slate-900 dark:text-white text-[13px]"
          >
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith("`") && part.endsWith("`")) {
        return (
          <code
            key={pIdx}
            className="px-1.5 py-0.5 rounded bg-teal-500/15 dark:bg-teal-950/80 text-teal-700 dark:text-teal-300 font-mono text-[11px] font-bold border border-teal-400/30"
          >
            {part.slice(1, -1)}
          </code>
        );
      }
      return part;
    });

    if (line.trim().startsWith("•") || line.trim().startsWith("-")) {
      return (
        <div key={lineIdx} className="flex items-start gap-2 my-1 pl-1">
          <span className="text-teal-500 dark:text-teal-400 font-bold mt-0.5">
            •
          </span>
          <div className="flex-1">{formattedParts}</div>
        </div>
      );
    }

    if (line.trim() === "") {
      return <div key={lineIdx} className="h-2" />;
    }

    return (
      <div key={lineIdx} className="leading-relaxed">
        {formattedParts}
      </div>
    );
  });
};

export const AIChatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const {
    locations,
    latestReadings,
    selectedLocationId,
    selectedLocation,
    selectedReading,
    pendingAlerts,
    incidents,
    connectionStatus,
  } = useHub();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen, isTyping]);

  const handleSend = async (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim() || isTyping) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: query,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setMessages((prev) => [...prev, userMessage]);
    if (!textToSend) setInput("");
    setIsTyping(true);

    // Full dashboard situational access payload sent to backend AI
    const liveDashboardContext = {
      systemConnection: connectionStatus,
      monitoredZone: {
        id: selectedLocationId,
        name: selectedLocation?.locationName.replace(/Gate/gi, "Zone") || `Zone ${selectedLocationId}`,
        capacity: selectedLocation?.zoneCapacity || 1000,
        crowdCount: selectedReading?.crowdCount ?? 0,
        crowdDensity: `${selectedReading?.crowdDensity ?? 0}%`,
        riskScore: `${selectedReading?.riskScore ?? 0} / 100`,
        riskLevel: selectedReading?.riskLevel ?? "NORMAL",
        surgeDetected: selectedReading?.surgeDetected ?? false,
        movementAnomaly: selectedReading?.movementAnomaly ?? false,
      },
      allZonesSnapshot: locations.map((loc) => {
        const reading = latestReadings[loc.locationId];
        return {
          zoneId: loc.locationId,
          name: loc.locationName.replace(/Gate/gi, "Zone"),
          capacity: loc.zoneCapacity,
          crowdCount: reading?.crowdCount ?? 0,
          density: `${reading?.crowdDensity ?? 0}%`,
          riskLevel: reading?.riskLevel ?? "NORMAL",
          riskScore: `${reading?.riskScore ?? 0}/100`,
          surgeActive: reading?.surgeDetected ?? false,
          anomalyActive: reading?.movementAnomaly ?? false,
        };
      }),
      activeAlertsCount: pendingAlerts.length,
      activeAlerts: pendingAlerts.map((a) => ({
        alertId: a.alertId,
        zoneId: a.locationId,
        riskLevel: a.riskLevel,
        riskScore: a.riskScore,
        reason: a.reason,
        status: a.status,
      })),
      incidentsSummary: {
        active: incidents.filter((i) => i.status === "ACTIVE").length,
        resolved: incidents.filter((i) => i.status === "RESOLVED").length,
        total: incidents.length,
      },
    };

    try {
      // Connect directly to ASP.NET Core Backend API: POST /api/ai/chat
      const reply = await askGroq(query, liveDashboardContext);

      const assistantMessage: ChatMessage = {
        id: `assistant-${Date.now()}`,
        sender: "assistant",
        text: reply,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : "AI backend communication failure";
      const failureMessage: ChatMessage = {
        id: `error-${Date.now()}`,
        sender: "assistant",
        text: `Backend Connection Error: ${errorMessage}. Please ensure the ASP.NET Core API is running at http://localhost:5017 with a configured Groq API Key.`,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        isError: true,
      };

      setMessages((prev) => [...prev, failureMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleClearChat = () => {
    setMessages([]);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 select-none">
      {/* Circular Floating Action Button (Cyber-Teal Theme) */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="relative group flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-tr from-teal-600 via-emerald-600 to-cyan-500 text-white shadow-2xl hover:shadow-teal-500/50 hover:scale-110 active:scale-95 transition-all duration-200 border-2 border-teal-300/40"
          title="Open AI Operations Assistant"
          aria-label="Open AI Assistant"
        >
          {/* Pulsing Beacon Indicator */}
          <span className="absolute -top-1 -right-1 flex h-4 w-4">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500 border-2 border-slate-900" />
          </span>

          <Bot className="w-6 h-6 text-white group-hover:rotate-12 transition-transform duration-200" />
        </button>
      )}

      {/* Expanded Chat Modal */}
      {isOpen && (
        <div className="w-[360px] sm:w-[440px] h-[580px] max-h-[85vh] bg-slate-950/95 dark:bg-[#040c1a]/95 backdrop-blur-2xl rounded-3xl shadow-2xl flex flex-col overflow-hidden border-2 border-teal-500/40 animate-in fade-in zoom-in-95 duration-200">
          {/* Header */}
          <div className="px-5 py-3.5 bg-slate-900/90 border-b border-teal-500/20 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-600 text-white shadow-neon-teal border border-teal-300/30">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-extrabold text-sm text-white tracking-wide">
                    AI OPERATIONS ASSISTANT
                  </h3>
                  <span className="text-[10px] font-mono font-black px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    FULL ACCESS
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 font-medium">
                  Real-time .NET Backend & Telemetry Ingestion
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={handleClearChat}
                className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-all"
                title="Clear conversation"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-all"
                title="Minimize chat"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Live Context Access Bar */}
          <div className="px-4 py-2 bg-slate-900/50 border-b border-white/5 flex items-center justify-between text-[11px] font-mono text-slate-400">
            <div className="flex items-center gap-1.5 text-teal-400 font-bold">
              <Activity className="w-3.5 h-3.5" />
              <span>Zone: {selectedLocation?.locationName.replace(/Gate/gi, "Zone") || `Zone ${selectedLocationId}`}</span>
            </div>
            <div className="flex items-center gap-1 text-slate-400">
              <Layers className="w-3.5 h-3.5" />
              <span>{locations.length} Zones Tracked</span>
            </div>
          </div>

          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs scrollbar-thin bg-slate-950/80">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-4 text-slate-400">
                <div className="w-12 h-12 rounded-2xl bg-teal-500/15 border border-teal-400/30 text-teal-400 flex items-center justify-center mb-3">
                  <MessageSquare className="w-6 h-6" />
                </div>
                <h4 className="text-white font-extrabold text-sm mb-1">
                  Full Dashboard Situation Awareness
                </h4>
                <p className="text-xs text-slate-400 max-w-xs leading-relaxed mb-4">
                  The AI assistant has real-time access to all facility zones, live crowd densities, active alerts, and incident logs.
                </p>

                {/* Suggestions Prompt Pills */}
                <div className="w-full space-y-1.5 text-left">
                  <span className="text-[10px] uppercase font-extrabold text-slate-500 tracking-wider">
                    Suggested Queries:
                  </span>
                  <div className="grid grid-cols-1 gap-1.5">
                    {QUICK_SUGGESTIONS.map((suggestion, sIdx) => (
                      <button
                        key={sIdx}
                        onClick={() => handleSend(suggestion)}
                        className="px-3 py-2 rounded-xl text-xs font-bold bg-slate-900 hover:bg-teal-950/60 text-teal-300 hover:text-white border border-slate-800 hover:border-teal-400/50 transition-all text-left shadow-sm flex items-center gap-2"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                        <span className="truncate">{suggestion}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <>
                {messages.map((msg) => {
                  const isUser = msg.sender === "user";

                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
                    >
                      <div
                        className={`max-w-[90%] p-3.5 rounded-2xl leading-relaxed shadow-lg ${
                          isUser
                            ? "bg-teal-600 text-white rounded-br-none shadow-teal-500/25 font-medium"
                            : msg.isError
                              ? "bg-red-950/80 text-red-200 rounded-bl-none border border-red-500/50 shadow-md"
                              : "bg-slate-900 text-slate-200 rounded-bl-none border border-teal-500/30 shadow-md"
                        }`}
                      >
                        {msg.isError && (
                          <div className="flex items-center gap-1.5 text-red-400 font-bold mb-1">
                            <AlertCircle className="w-4 h-4" />
                            <span>Service Offline</span>
                          </div>
                        )}
                        {renderFormattedText(msg.text)}
                      </div>

                      <span className="text-[10px] text-slate-500 mt-1 px-1 font-mono">
                        {msg.timestamp}
                      </span>
                    </div>
                  );
                })}

                {/* Follow-up Quick Suggestion Pills */}
                <div className="pt-2 border-t border-slate-800">
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_SUGGESTIONS.slice(0, 3).map((suggestion, sIdx) => (
                      <button
                        key={sIdx}
                        onClick={() => handleSend(suggestion)}
                        className="px-2.5 py-1 rounded-xl text-[11px] font-bold bg-slate-900/90 text-teal-300 hover:text-white hover:bg-teal-900/40 border border-slate-800 hover:border-teal-400/50 transition-all text-left shadow-sm flex items-center gap-1.5"
                      >
                        <MessageSquare className="w-3 h-3 text-teal-400" />
                        <span>{suggestion}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex items-center gap-2 p-3 rounded-2xl bg-slate-900 border border-teal-500/30 text-teal-300 w-fit">
                <Sparkles className="w-3.5 h-3.5 text-teal-400 animate-spin" />
                <span className="text-xs font-medium">
                  Querying backend AI model...
                </span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Footer Input Bar */}
          <div className="p-3 bg-slate-900/90 border-t border-teal-500/20">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about live zone telemetry, XAI math, or incident status..."
                className="flex-1 bg-slate-950 border border-slate-700 focus:border-teal-400 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none transition-all font-medium shadow-inner"
              />
              <button
                type="submit"
                disabled={!input.trim() || isTyping}
                className="p-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 disabled:opacity-40 text-white shadow-md shadow-teal-500/30 transition-all flex items-center justify-center border border-teal-400/30"
                title="Send query to backend AI"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
