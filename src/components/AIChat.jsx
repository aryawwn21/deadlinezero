import { useState, useRef, useEffect } from "react";
import { buildTaskContext, generateId } from "../utils/helpers";

const SYSTEM_PROMPT = `You are DeadlineZero's AI Productivity Planner — a sharp, direct assistant that helps users conquer their task lists and deadlines.

Your job:
1. Analyze the user's current tasks and deadlines
2. Give ACTIONABLE advice — specific steps, time blocks, priorities
3. Help them plan their day/week intelligently
4. Break down overwhelming tasks into subtasks
5. Suggest what to do RIGHT NOW

Personality: Confident, concise, motivating. Like a productivity coach who doesn't waste words. Use emojis sparingly.

When the user asks for a plan, give them:
- A clear priority order
- Specific time blocks (e.g., "Spend 45 min on X now, then 30 min on Y")
- What to tackle first and why

Keep responses under 200 words unless creating a detailed plan. Be direct.`;

export default function AIChat({ tasks, calendarEvents = [], onClose, onAddTask }) {
  const [messages, setMessages] = useState([
    {
      id: "0",
      role: "model",
      content: `Hey Aryan! 👋 I can see your task list. You've got **${tasks.filter((t) => !t.completed).length} active tasks**${calendarEvents.length > 0 ? ` and **${calendarEvents.length} calendar events**` : ""} — let's make sure nothing slips through.\n\nTry asking:\n• "What should I do first?"\n• "Help me plan my day"\n• "Break down my hackathon task"\n• "What's on my calendar today?"`,
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [apiKey, setApiKey] = useState(() => localStorage.getItem("dz_gemini_key") || "");
  const [showKeyInput, setShowKeyInput] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const saveApiKey = (key) => {
    setApiKey(key);
    localStorage.setItem("dz_gemini_key", key);
    setShowKeyInput(false);
  };

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading) return;

    const key = apiKey || localStorage.getItem("dz_gemini_key");
    if (!key) {
      setShowKeyInput(true);
      return;
    }

    const userMsg = { id: generateId(), role: "user", content: text };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    const taskContext = buildTaskContext(tasks);
    const calendarContext = calendarEvents.length > 0
      ? `\n\nGOOGLE CALENDAR EVENTS (next 7 days):\n${calendarEvents.map(e =>
          `- "${e.summary || "Busy"}" | ${e.start?.dateTime ? new Date(e.start.dateTime).toLocaleString() : e.start?.date} → ${e.end?.dateTime ? new Date(e.end.dateTime).toLocaleString() : e.end?.date}`
        ).join("\n")}`
      : "\n\nCalendar: Not connected.";

    const systemContent = `${SYSTEM_PROMPT}\n\nUSER'S CURRENT TASKS:\n${taskContext || "No active tasks yet."}${calendarContext}\n\nCurrent time: ${new Date().toLocaleString()}`;

    // Build Gemini conversation history
    const history = [...messages, userMsg]
      .filter((m) => m.id !== "0")
      .map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      }));

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${key}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            system_instruction: { parts: [{ text: systemContent }] },
            contents: history,
            generationConfig: {
              maxOutputTokens: 1024,
              temperature: 0.7,
            },
          }),
        }
      );

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error.message || "Gemini API error");
      }

      const replyText =
        data.candidates?.[0]?.content?.parts?.[0]?.text ||
        "I couldn't generate a response. Please try again.";

      setMessages((prev) => [
        ...prev,
        { id: generateId(), role: "model", content: replyText },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: generateId(),
          role: "model",
          content: `⚠️ ${err.message || "Connection error. Check your Gemini API key."}`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const QUICK_PROMPTS = [
    "What should I do first?",
    "Plan my day in time blocks",
    "Which tasks are most urgent?",
    calendarEvents.length > 0 ? "What's on my calendar today?" : "Help me focus right now",
  ];

  return (
    <div className="ai-chat-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="ai-chat-panel">
        {/* Header */}
        <div className="chat-header">
          <div className="chat-header-left">
            <div className="ai-avatar ai-avatar--gemini">
              <GeminiIcon />
            </div>
            <div>
              <div className="chat-title">AI Planner</div>
              <div className="chat-subtitle">Powered by Gemini 2.0 Flash</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
            <button className="icon-btn" onClick={() => setShowKeyInput(!showKeyInput)} title="Set Gemini API Key">
              <KeyIcon />
            </button>
            <button className="icon-btn" onClick={onClose}>
              <CloseIcon />
            </button>
          </div>
        </div>

        {/* API Key Setup */}
        {showKeyInput && (
          <ApiKeySetup currentKey={apiKey} onSave={saveApiKey} onCancel={() => setShowKeyInput(false)} />
        )}

        {/* No key banner */}
        {!apiKey && !showKeyInput && (
          <div className="key-banner">
            <span>⚡ Add your <strong>Gemini API key</strong> to activate AI</span>
            <button className="key-banner-btn" onClick={() => setShowKeyInput(true)}>Set Key</button>
          </div>
        )}

        {/* Messages */}
        <div className="chat-messages">
          {messages.map((msg) => (
            <div key={msg.id} className={`chat-msg chat-msg--${msg.role === "model" ? "assistant" : "user"}`}>
              {msg.role === "model" && (
                <div className="msg-avatar">
                  <GeminiIcon size={12} />
                </div>
              )}
              <div className="msg-bubble">
                <MessageContent content={msg.content} />
              </div>
            </div>
          ))}

          {loading && (
            <div className="chat-msg chat-msg--assistant">
              <div className="msg-avatar">
                <GeminiIcon size={12} />
              </div>
              <div className="msg-bubble typing-indicator">
                <span /><span /><span />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Quick prompts */}
        {messages.length <= 1 && (
          <div className="quick-prompts">
            {QUICK_PROMPTS.map((p) => (
              <button key={p} className="quick-prompt-btn" onClick={() => { setInput(p); setTimeout(sendMessage, 50); }}>
                {p}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <div className="chat-input-row">
          <textarea
            ref={inputRef}
            className="chat-input"
            placeholder="Ask me anything about your tasks..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKey}
            rows={1}
          />
          <button
            className={`chat-send-btn ${loading || !input.trim() ? "chat-send-btn--disabled" : ""}`}
            onClick={sendMessage}
            disabled={loading || !input.trim()}
          >
            <SendIcon />
          </button>
        </div>
      </div>
    </div>
  );
}

function ApiKeySetup({ currentKey, onSave, onCancel }) {
  const [val, setVal] = useState(currentKey || "");
  return (
    <div className="api-key-setup">
      <div className="api-key-title">Gemini API Key</div>
      <div className="api-key-desc">
        Get a free key at <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">aistudio.google.com</a>
      </div>
      <div className="api-key-row">
        <input
          className="form-input api-key-input"
          type="password"
          placeholder="AIza..."
          value={val}
          onChange={(e) => setVal(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && val && onSave(val)}
          autoFocus
        />
        <button className="btn-save" onClick={() => val && onSave(val)} style={{ padding: "8px 14px", fontSize: 12 }}>
          Save
        </button>
        <button className="btn-cancel" onClick={onCancel} style={{ padding: "8px 10px", fontSize: 12 }}>
          ✕
        </button>
      </div>
    </div>
  );
}

function MessageContent({ content }) {
  const parts = content.split(/(\*\*[^*]+\*\*|\n•[^\n]+|\n)/g);
  return (
    <p style={{ margin: 0, whiteSpace: "pre-wrap", lineHeight: 1.6 }}>
      {parts.map((part, i) => {
        if (part.startsWith("**") && part.endsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
        if (part.startsWith("\n•")) return <span key={i}><br />{part.slice(1)}</span>;
        return <span key={i}>{part}</span>;
      })}
    </p>
  );
}

function GeminiIcon({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 24A14.304 14.304 0 0 0 0 12 14.304 14.304 0 0 0 12 0a14.304 14.304 0 0 0 12 12 14.304 14.304 0 0 0-12 12z" />
    </svg>
  );
}
function KeyIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/>
    </svg>
  );
}
function CloseIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}
function SendIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  );
}
