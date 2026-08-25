import React, { useState, useRef, useEffect } from "react";
import { Bot, Send, Sparkles, Trash2, ChevronDown, Play } from "lucide-react";
import { useHub } from "../context/HubContext";
import {
  AIAssistantService,
  ChatMessage,
} from "../services/aiAssistantService";
import { ScenarioKind } from "../types/contracts";
import { askGroq } from "@/services/aiChatApi";

// Simple Markdown & Formula Parser for rich readable chat bubbles
const renderFormattedText = (text: string) => {
  const lines = text.split("\n");

  return lines.map((line, lineIdx) => {
    // Check if line is a mathematical formula (e.g. $$ ... $$)
    if (line.trim().startsWith("$$") && line.trim().endsWith("$$")) {
      const formula = line.replace(/\$\$/g, "").trim();
      return (
        <div
          key={lineIdx}
          className="my-2 p-2.5 rounded-xl bg-purple-950/60 dark:bg-purple-950/80 border border-purple-400/40 text-purple-200 font-mono text-xs font-bold leading-relaxed text-center shadow-inner"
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
            className="px-1.5 py-0.5 rounded bg-blue-500/15 dark:bg-blue-950/80 text-blue-700 dark:text-cyan-300 font-mono text-[11px] font-bold border border-blue-400/30"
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
          <span className="text-blue-500 dark:text-blue-400 font-bold mt-0.5">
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
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      sender: "assistant",
      text: `👋 **Welcome to CrowdGuard AI Assistant!**\n\nI can explain any feature of this prototype, detail our **YOLOv8 Computer Vision**, **SignalR Real-Time Telemetry**, **Explainable AI (XAI)** mathematical models, or trigger interactive demo scenarios for you.\n\nWhat would you like to know?`,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      quickSuggestions: [
        "Explain the XAI Risk Formula",
        "How does YOLO Vision work?",
        "How does SignalR Telemetry work?",
        "Trigger Crowd Surge Simulation",
        "What is in-scope vs out-of-scope?",
      ],
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const {
    locations,
    selectedLocationId,
    selectedLocation,
    selectedReading,
    pendingAlerts,
    incidents,
    simulateScenario,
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
    if (!query.trim()) return;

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

    const context = {
      locations,
      selectedLocationId,
      selectedLocation,
      selectedReading,
      pendingAlerts,
      incidents,
    };

    // Local rule-based response computed immediately — used as fallback
    // and as the source of actionButton/quickSuggestions either way
    const localResponse = AIAssistantService.generateResponse(query, context);

    let finalText = localResponse.text;

    try {
      const groqReply = await askGroq(query, context);
      finalText = groqReply;
    } catch (err) {
      console.warn("Groq unavailable, using local fallback response:", err);
      // finalText stays as localResponse.text
    }

    const assistantMessage: ChatMessage = {
      id: `assistant-${Date.now()}`,
      sender: "assistant",
      text: finalText,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      actionButton: localResponse.actionButton,
      quickSuggestions: localResponse.quickSuggestions,
    };

    setMessages((prev) => [...prev, assistantMessage]);
    setIsTyping(false);
  };

  const handleActionClick = (scenario: ScenarioKind) => {
    simulateScenario(scenario, selectedLocationId);
    const actionNotice: ChatMessage = {
      id: `action-${Date.now()}`,
      sender: "assistant",
      text: `✅ **Scenario Triggered**: Started \`${scenario.toUpperCase()}\` simulation on Gate ${selectedLocationId}. Real-time SignalR telemetry and cameras are now updating live!`,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    setMessages((prev) => [...prev, actionNotice]);
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        sender: "assistant",
        text: `Chat cleared. Ask me anything about the **CrowdGuard AI** architecture, algorithms, or disaster management features!`,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        quickSuggestions: [
          "Explain the XAI Risk Formula",
          "How does SignalR Telemetry work?",
          "Trigger Critical Emergency Scenario",
        ],
      },
    ]);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 select-none">
      {/* Floating Action Button (Closed State) */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="relative group flex items-center gap-3 px-4 py-3.5 rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-500 text-white shadow-2xl hover:shadow-blue-500/50 hover:scale-105 active:scale-95 transition-all duration-200 border border-white/25"
          title="Open CrowdGuard AI Assistant"
        >
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-400"></span>
          </span>

          <div className="flex items-center gap-2">
            <Bot className="w-5 h-5 text-cyan-300 animate-pulse-glow" />
            <span className="font-extrabold text-sm tracking-wide">
              AI Assistant
            </span>
          </div>

          <span className="hidden sm:inline-block text-[11px] font-bold px-2 py-0.5 rounded-full bg-black/30 border border-white/10 text-cyan-200">
            Ask Features
          </span>
        </button>
      )}

      {/* Expanded Chat Modal */}
      {isOpen && (
        <div className="w-[360px] sm:w-[440px] h-[580px] max-h-[85vh] bg-slate-950/95 dark:bg-[#060b18]/95 backdrop-blur-2xl rounded-3xl shadow-2xl flex flex-col overflow-hidden border-2 border-blue-500/50 animate-in fade-in zoom-in-95 duration-200">
          {/* Header */}
          <div className="px-5 py-4 bg-slate-900 border-b border-white/15 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 via-indigo-600 to-blue-600 text-white shadow-neon-blue border border-white/20">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-extrabold text-sm text-white">
                    CROWDGUARD ASSISTANT
                  </h3>
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/25 text-emerald-300 border border-emerald-500/40 shadow-neon-green">
                    ONLINE
                  </span>
                </div>
                <p className="text-xs text-slate-300 font-medium">
                  Prototype Guide & Scenario Controller
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={handleClearChat}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all"
                title="Clear conversation"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all"
                title="Minimize chat"
              >
                <ChevronDown className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs scrollbar-thin bg-slate-950/80">
            {messages.map((msg) => {
              const isUser = msg.sender === "user";

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[90%] p-4 rounded-2xl leading-relaxed shadow-lg ${
                      isUser
                        ? "bg-blue-600 text-white rounded-br-none shadow-blue-500/25 font-medium"
                        : "bg-slate-900 text-slate-200 rounded-bl-none border border-slate-700/70 shadow-md"
                    }`}
                  >
                    {renderFormattedText(msg.text)}

                    {/* Interactive Action Button in AI Bubble */}
                    {msg.actionButton && (
                      <div className="mt-3 pt-2.5 border-t border-slate-700/60">
                        <button
                          onClick={() =>
                            handleActionClick(msg.actionButton!.scenario)
                          }
                          className="w-full py-2.5 px-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg shadow-blue-500/30 transition-all border border-white/20"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>{msg.actionButton.label}</span>
                        </button>
                      </div>
                    )}
                  </div>

                  <span className="text-[10px] text-slate-400 mt-1 px-1 font-mono">
                    {msg.timestamp}
                  </span>

                  {/* Suggested Question Chips */}
                  {!isUser &&
                    msg.quickSuggestions &&
                    msg.quickSuggestions.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2.5 max-w-[95%]">
                        {msg.quickSuggestions.map((suggestion, sIdx) => (
                          <button
                            key={sIdx}
                            onClick={() => handleSend(suggestion)}
                            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-900/90 text-cyan-300 hover:text-white hover:bg-blue-600/30 border border-slate-700/80 hover:border-cyan-400 transition-all text-left shadow-sm flex items-center gap-1.5"
                          >
                            <span>💬</span>
                            <span>{suggestion}</span>
                          </button>
                        ))}
                      </div>
                    )}
                </div>
              );
            })}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex items-center gap-2 p-3 rounded-2xl bg-slate-900 border border-slate-700 text-slate-300 w-fit">
                <Sparkles className="w-4 h-4 text-cyan-400 animate-spin" />
                <span className="text-xs font-medium">
                  Assistant is formulating answer...
                </span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Footer Input Bar */}
          <div className="p-3.5 bg-slate-900 border-t border-white/15">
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
                placeholder="Ask about XAI, YOLO, SignalR, or trigger a demo..."
                className="flex-1 bg-slate-950 border border-slate-700 focus:border-cyan-400 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-400 focus:outline-none transition-all font-medium shadow-inner"
              />
              <button
                type="submit"
                disabled={!input.trim() || isTyping}
                className="p-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white shadow-md shadow-blue-500/30 transition-all flex items-center justify-center border border-white/10"
                title="Send message"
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
