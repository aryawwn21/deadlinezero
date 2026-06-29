import { useState, useEffect, useCallback } from "react";
import { getUrgencyLevel, formatDeadline } from "../utils/helpers";

// ─── Google OAuth Config ───────────────────────────────────────
// Users set their own Client ID from Google Cloud Console
const SCOPES = "https://www.googleapis.com/auth/calendar.readonly";
const DISCOVERY_DOC = "https://www.googleapis.com/discovery/v1/apis/calendar/v3/rest";

export default function CalendarView({ tasks, onEventsLoaded }) {
  const [status, setStatus] = useState("idle"); // idle | loading | connected | error
  const [events, setEvents] = useState([]);
  const [error, setError] = useState("");
  const [clientId, setClientId] = useState(() => localStorage.getItem("dz_gcal_client_id") || "");
  const [showSetup, setShowSetup] = useState(false);
  const [gapiReady, setGapiReady] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [view, setView] = useState("week"); // week | day

  // Load Google API scripts
  useEffect(() => {
    if (window.gapi) { setGapiReady(true); return; }
    const script = document.createElement("script");
    script.src = "https://apis.google.com/js/api.js";
    script.onload = () => {
      window.gapi.load("client", () => setGapiReady(true));
    };
    script.onerror = () => setError("Failed to load Google API.");
    document.body.appendChild(script);
    return () => { if (document.body.contains(script)) document.body.removeChild(script); };
  }, []);

  const initAndConnect = useCallback(async () => {
    if (!clientId) { setShowSetup(true); return; }
    setStatus("loading");
    setError("");

    try {
      await window.gapi.client.init({
        discoveryDocs: [DISCOVERY_DOC],
      });

      // Use Google Identity Services for OAuth
      const tokenClient = window.google?.accounts?.oauth2?.initTokenClient({
        client_id: clientId,
        scope: SCOPES,
        callback: async (tokenResponse) => {
          if (tokenResponse.error) {
            setError("OAuth failed: " + tokenResponse.error);
            setStatus("error");
            return;
          }
          window.gapi.client.setToken({ access_token: tokenResponse.access_token });
          await fetchEvents();
        },
      });

      if (!tokenClient) {
        // Fallback: load GIS script
        await loadGIS();
        return;
      }
      tokenClient.requestAccessToken();
    } catch (err) {
      setError(err.message || "Initialization failed.");
      setStatus("error");
    }
  }, [clientId, gapiReady]);

  const loadGIS = () => {
    return new Promise((resolve) => {
      if (window.google?.accounts) { resolve(); return; }
      const s = document.createElement("script");
      s.src = "https://accounts.google.com/gsi/client";
      s.onload = resolve;
      document.body.appendChild(s);
    }).then(initAndConnect);
  };

  const fetchEvents = async () => {
    try {
      const now = new Date();
      const oneWeekLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

      const response = await window.gapi.client.calendar.events.list({
        calendarId: "primary",
        timeMin: now.toISOString(),
        timeMax: oneWeekLater.toISOString(),
        showDeleted: false,
        singleEvents: true,
        maxResults: 50,
        orderBy: "startTime",
      });

      const items = response.result.items || [];
      setEvents(items);
      onEventsLoaded(items);
      setStatus("connected");
    } catch (err) {
      setError("Failed to fetch calendar events: " + (err.result?.error?.message || err.message));
      setStatus("error");
    }
  };

  const disconnect = () => {
    if (window.gapi?.client?.getToken()) {
      window.google?.accounts?.oauth2?.revoke(window.gapi.client.getToken().access_token);
      window.gapi.client.setToken(null);
    }
    setEvents([]);
    onEventsLoaded([]);
    setStatus("idle");
  };

  // Generate week dates
  const getWeekDates = () => {
    const start = new Date(selectedDate);
    const day = start.getDay();
    start.setDate(start.getDate() - day);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  };

  const weekDates = getWeekDates();
  const today = new Date();

  const getEventsForDate = (date) => {
    return events.filter((e) => {
      const start = e.start?.dateTime ? new Date(e.start.dateTime) : new Date(e.start?.date);
      return start.toDateString() === date.toDateString();
    });
  };

  const getTasksForDate = (date) => {
    return tasks.filter((t) => {
      if (t.completed) return false;
      const dl = new Date(t.deadline);
      return dl.toDateString() === date.toDateString();
    });
  };

  return (
    <div className="calendar-view">
      <div className="calendar-header">
        <div>
          <h1 className="dash-greeting">Calendar</h1>
          <p className="dash-subtitle">Your schedule + deadlines in one view</p>
        </div>
        <div className="cal-header-actions">
          {status === "connected" ? (
            <>
              <div className="cal-connected-badge">
                <span className="cal-dot" />
                Google Calendar synced
              </div>
              <button className="btn-cancel" onClick={disconnect} style={{ padding: "6px 12px", fontSize: 12 }}>
                Disconnect
              </button>
            </>
          ) : (
            <button
              className="btn-connect-cal"
              onClick={() => gapiReady ? initAndConnect() : setShowSetup(true)}
              disabled={status === "loading"}
            >
              <CalIcon />
              {status === "loading" ? "Connecting..." : "Connect Google Calendar"}
            </button>
          )}
          <button className="icon-btn" onClick={() => setShowSetup(!showSetup)} title="Settings">
            <SettingsIcon />
          </button>
        </div>
      </div>

      {/* Setup Panel */}
      {showSetup && (
        <CalendarSetup
          clientId={clientId}
          onSave={(id) => {
            setClientId(id);
            localStorage.setItem("dz_gcal_client_id", id);
            setShowSetup(false);
          }}
          onClose={() => setShowSetup(false)}
        />
      )}

      {/* Error */}
      {error && (
        <div className="cal-error">
          ⚠️ {error}
          <button onClick={() => setError("")}>✕</button>
        </div>
      )}

      {/* Week Navigation */}
      <div className="cal-nav">
        <button className="cal-nav-btn" onClick={() => {
          const d = new Date(selectedDate);
          d.setDate(d.getDate() - 7);
          setSelectedDate(d);
        }}>← Prev</button>
        <span className="cal-nav-label">
          {weekDates[0].toLocaleDateString([], { month: "short", day: "numeric" })} –{" "}
          {weekDates[6].toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" })}
        </span>
        <button className="cal-nav-btn" onClick={() => setSelectedDate(new Date())}>Today</button>
        <button className="cal-nav-btn" onClick={() => {
          const d = new Date(selectedDate);
          d.setDate(d.getDate() + 7);
          setSelectedDate(d);
        }}>Next →</button>
      </div>

      {/* Week Grid */}
      <div className="cal-week-grid">
        {weekDates.map((date) => {
          const dateEvents = getEventsForDate(date);
          const dateTasks = getTasksForDate(date);
          const isToday = date.toDateString() === today.toDateString();

          return (
            <div key={date.toISOString()} className={`cal-day-col ${isToday ? "cal-day-col--today" : ""}`}>
              {/* Day Header */}
              <div className="cal-day-header">
                <span className="cal-day-name">
                  {date.toLocaleDateString([], { weekday: "short" })}
                </span>
                <span className={`cal-day-num ${isToday ? "cal-day-num--today" : ""}`}>
                  {date.getDate()}
                </span>
              </div>

              {/* Events */}
              <div className="cal-day-body">
                {dateTasks.map((task) => {
                  const urgency = getUrgencyLevel(task.deadline);
                  return (
                    <div key={task.id} className={`cal-task-item cal-task--${urgency}`}>
                      <span className="cal-item-dot" />
                      <div>
                        <div className="cal-item-title">{task.title}</div>
                        <div className="cal-item-time">
                          {new Date(task.deadline).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </div>
                      </div>
                    </div>
                  );
                })}

                {dateEvents.map((event) => (
                  <div key={event.id} className="cal-event-item">
                    <span className="cal-event-dot" />
                    <div>
                      <div className="cal-item-title">{event.summary || "Busy"}</div>
                      {event.start?.dateTime && (
                        <div className="cal-item-time">
                          {new Date(event.start.dateTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          {" – "}
                          {new Date(event.end.dateTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </div>
                      )}
                      {event.start?.date && !event.start?.dateTime && (
                        <div className="cal-item-time">All day</div>
                      )}
                    </div>
                  </div>
                ))}

                {dateTasks.length === 0 && dateEvents.length === 0 && (
                  <div className="cal-empty-day">—</div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="cal-legend">
        <div className="legend-item">
          <span className="legend-dot legend-dot--task-critical" />
          <span>Critical deadline</span>
        </div>
        <div className="legend-item">
          <span className="legend-dot legend-dot--task-upcoming" />
          <span>Upcoming deadline</span>
        </div>
        <div className="legend-item">
          <span className="legend-dot legend-dot--event" />
          <span>Google Calendar event</span>
        </div>
      </div>

      {/* Not connected — show tasks only CTA */}
      {status === "idle" && (
        <div className="cal-connect-cta">
          <div className="cta-icon">📅</div>
          <h3>Connect Google Calendar</h3>
          <p>See your meetings and deadlines side-by-side. Your tasks above are already shown.</p>
          <button className="btn-connect-cal" onClick={() => setShowSetup(true)}>
            <CalIcon /> Set up Google Calendar
          </button>
        </div>
      )}
    </div>
  );
}

function CalendarSetup({ clientId, onSave, onClose }) {
  const [val, setVal] = useState(clientId || "");
  return (
    <div className="cal-setup">
      <div className="cal-setup-title">Google Calendar Setup</div>
      <div className="cal-setup-steps">
        <div className="setup-step">
          <span className="step-num">1</span>
          <span>Go to <a href="https://console.cloud.google.com/" target="_blank" rel="noreferrer">console.cloud.google.com</a></span>
        </div>
        <div className="setup-step">
          <span className="step-num">2</span>
          <span>Create project → Enable <strong>Google Calendar API</strong></span>
        </div>
        <div className="setup-step">
          <span className="step-num">3</span>
          <span>Credentials → OAuth 2.0 Client ID → Web Application → Add your domain to Authorized Origins</span>
        </div>
        <div className="setup-step">
          <span className="step-num">4</span>
          <span>Copy your Client ID below</span>
        </div>
      </div>
      <div className="api-key-row" style={{ marginTop: 12 }}>
        <input
          className="form-input api-key-input"
          placeholder="123456789-abc.apps.googleusercontent.com"
          value={val}
          onChange={(e) => setVal(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && val && onSave(val)}
        />
        <button className="btn-save" onClick={() => val && onSave(val)} style={{ padding: "8px 14px", fontSize: 12 }}>
          Save
        </button>
        <button className="btn-cancel" onClick={onClose} style={{ padding: "8px 10px", fontSize: 12 }}>
          ✕
        </button>
      </div>
    </div>
  );
}

function CalIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

function SettingsIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}
