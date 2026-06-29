# ⚡ DeadlineZero — AI-Powered Productivity Companion

**Vibe2Ship Hackathon | Problem Statement 1: The Last-Minute Life Saver**

> Never miss a deadline again. DeadlineZero uses AI to help you plan, prioritize, and complete tasks before it's too late.

---

## 🚀 Features

- **Smart Task Dashboard** — Tasks auto-sorted by urgency + priority
- **Real-time Deadline Tracking** — Color-coded urgency levels (Overdue → Critical → Urgent → Upcoming)
- **AI Planner (Claude-powered)** — Chat with AI to get a personalized productivity plan
- **Subtask Management** — Break down complex tasks with progress tracking
- **Analytics Dashboard** — Completion rates, category breakdowns, streaks
- **Context-aware Alerts** — Escalating warnings as deadlines approach

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite |
| AI Engine | Anthropic Claude API (claude-sonnet-4-6) |
| Styling | Pure CSS (custom design system) |
| Deployment | Google Cloud Run via Docker |

---

## ⚙️ Local Setup

```bash
# 1. Clone and install
cd deadlinezero
npm install

# 2. Run dev server
npm run dev
# → http://localhost:5173
```

---

## 🐳 Deploy to Google Cloud Run

```bash
# 1. Build the Docker image
docker build -t deadlinezero .

# 2. Tag for Google Container Registry
docker tag deadlinezero gcr.io/YOUR_PROJECT_ID/deadlinezero

# 3. Push to GCR
docker push gcr.io/YOUR_PROJECT_ID/deadlinezero

# 4. Deploy to Cloud Run
gcloud run deploy deadlinezero \
  --image gcr.io/YOUR_PROJECT_ID/deadlinezero \
  --platform managed \
  --region asia-south1 \
  --allow-unauthenticated \
  --port 8080
```

Or use **Google AI Studio** → Deploy with Antigravity for a 1-click deploy.

---

## 📁 Project Structure

```
deadlinezero/
├── src/
│   ├── App.jsx              # Root component, state management
│   ├── main.jsx             # Entry point
│   ├── styles.css           # Design system
│   ├── components/
│   │   ├── Dashboard.jsx    # Main task view
│   │   ├── TaskCard.jsx     # Individual task cards
│   │   ├── AIChat.jsx       # AI Planning assistant
│   │   ├── TaskModal.jsx    # Add/edit task modal
│   │   ├── Analytics.jsx    # Analytics view
│   │   └── Sidebar.jsx      # Navigation sidebar
│   └── utils/
│       └── helpers.js       # Urgency calc, sorting, formatting
├── Dockerfile               # Cloud Run deployment
├── index.html
├── vite.config.js
└── package.json
```

---

## 🎯 Evaluation Criteria Coverage

| Criteria | How We Address It |
|---|---|
| Problem Solving & Impact (20%) | Directly solves deadline-missing with proactive AI |
| Agentic Depth (20%) | Claude AI analyzes all tasks, plans your day, gives actionable advice |
| Innovation & Creativity (20%) | Beyond reminders — AI planner, auto-priority sorting, urgency escalation |
| Usage of Google Technologies (15%) | Claude API + Google Cloud Run deployment |
| Product Experience & Design (10%) | Dark, professional UI with urgency-driven visual hierarchy |
| Technical Implementation (10%) | React + Vite, clean component architecture, real API integration |
| Completeness & Usability (5%) | All core flows working: add, edit, delete, complete, plan |

---

Built for **Vibe2Ship Hackathon** by Aryan | BVCOE, New Delhi
