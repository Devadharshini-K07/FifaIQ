<div align="center">
  <img src="https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase" />
  <img src="https://img.shields.io/badge/Gemini_AI-4285F4?style=for-the-badge&logo=google&logoColor=white" alt="Gemini AI" />
  <img src="https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Vercel" />
</div>

<br />

<div align="center">
  <h1 align="center">⚽ FifaIQ</h1>
  <p align="center">
    <strong>AI-Powered Stadium Operations & Fan Engagement Platform for FIFA World Cup 2026</strong>
  </p>
</div>

---

## 📖 Project Overview

**FifaIQ** is a comprehensive, intelligent platform designed to revolutionize the stadium experience during the FIFA World Cup 2026. Powered entirely by **Google Gemini AI**, it transforms chaotic large-scale event operations into a streamlined, highly responsive ecosystem.

FifaIQ tackles the logistical nightmares of crowd control, slow emergency response times, and communication silos by introducing AI-driven insights, automated reporting workflows, and real-time sustainability tracking. 

**Who are the users?**
- **Fans**: Enjoy smart navigation, AI assistance, and seamless emergency reporting.
- **Volunteers**: Receive automated incident briefs, intelligent action plans, and real-time assignments.
- **Managers**: Command stadium operations with AI-generated operations summaries, proactive recommendations, and one-click broadcasts.

---

## ❓ Why FifaIQ?

Traditional stadium operations rely on slow, manual communication that breaks down under the immense pressure of global events. **FifaIQ** solves this by using AI to instantly process emergencies, predict bottlenecks, and automate workflows. By seamlessly uniting Fans, Volunteers, and Managers into a single intelligent ecosystem, it ensures a safer, greener, and vastly superior World Cup experience.

---

## 🎥 Demo Video

Watch the complete demonstration here:

[Demo Video]
https://drive.google.com/file/d/1Y65eaN-74-sAgVJdUyBDddKp474mSgcD/view?usp=sharing

---

## ⚡ What Makes FifaIQ Different?

- **Google Gemini AI integrated across all three portals** for intelligent, context-aware assistance.
- **Closed-loop emergency response workflow** connecting fans directly to the closest available volunteers.
- **Sustainability through Green Stars**, gamifying eco-friendly choices.
- **Intelligent Matchday Lucky Draw** that securely rewards sustainable fans.
- **AI-powered recommendations and broadcasts** to prevent bottlenecks before they occur.
- **Real-time synchronization using Supabase**, ensuring live updates across the entire stadium network.

---

## ⚠️ Problem Statement

Managing large-scale sporting events like the FIFA World Cup presents monumental challenges:
- **Crowd Management:** Massive surges in attendance create dangerous bottlenecks and confusion.
- **Emergency Response:** Traditional reporting is slow, unorganized, and lacks actionable context for responders.
- **Fan Engagement:** Keeping fans informed, safe, and engaged across massive stadiums is difficult.
- **Communication:** Siloed communication between fans, volunteers, and managers leads to delays and critical failures.
- **Sustainability:** Tracking and incentivizing eco-friendly behavior at an individual scale is historically impossible.

---

## 💡 Our Solution

FifaIQ tackles these challenges head-on through:
- **AI-Powered Insights:** Google Gemini analyzes live data to provide proactive recommendations and automated incident briefs.
- **Smart Dashboards:** Tailored, real-time command centers for Managers, Volunteers, and Fans.
- **Emergency Workflows:** A rapid, closed-loop system connecting fan reports directly to volunteer action.
- **Sustainability Features:** The "Green Stars" program incentivizes eco-friendly fan behavior with gamification.
- **Role-Based Portals:** Secure, specific access levels ensuring the right people have the right tools at all times.

---

## ✨ Core Portals & Features

### 🏟️ Fan Portal (Engagement & Safety)
- **AI Fan Assistant:** 24/7 intelligent chat support for stadium queries and navigation.
- **Emergency Reporting:** Instant incident logging with live status tracking.
- **Green Stars Gamification:** Earn points for eco-friendly choices to unlock exclusive rewards.

### 🛡️ Volunteer Portal (AI-Powered Dispatch)
- **Unified Action Dashboard:** A centralized view of assigned emergencies and stadium tasks.
- **AI Incident Briefs:** Gemini instantly generates step-by-step action plans for reported emergencies.
- **Live Status Sync:** Real-time updates bridge the gap between responders, managers, and fans.

### 👑 Manager Portal (Command Center)
- **Operations Dashboard:** A high-level view of stadium health, crowd sizes, and active volunteers.
- **AI Operations Summary:** Gemini synthesizes live data into an actionable, real-time sit-rep.
- **Gamified Lucky Draw Engine:** Run secure, transaction-safe Matchday Lucky Draws (with a robust developer `Reset Demo` tool!).
- **Automated Notifications:** Send intelligent broadcast alerts or personalized prize notifications instantly.

---

## 🧠 AI Features

**Google Gemini** is the brain behind FifaIQ's operations.

| Feature | Gemini AI Usage |
|---------|-----------------|
| **Fan Assistant** | Multilingual stadium assistance and navigation |
| **Volunteer Assistant** | Real-time incident guidance and situational support |
| **Operations Summary** | Executive dashboard summaries parsing complex live metrics |
| **AI Recommendations** | Proactive operational insights and crowd control strategies |
| **Broadcast Generator** | Context-aware, urgency-appropriate public announcements |
| **Incident Briefs** | Automated, step-by-step emergency response plans |

---

## 🛠️ Tech Stack

| Technology | Purpose |
|------------|---------|
| **Next.js 16** | Frontend framework & Server Actions |
| **TypeScript** | Type-safe application logic |
| **Tailwind CSS** | Utility-first styling & responsive design |
| **Supabase** | PostgreSQL database, Authentication & Real-time subscriptions |
| **Google Gemini API** | Large Language Model integration for all AI features |
| **Framer Motion** | Fluid UI animations and transitions |
| **Vercel** | Edge deployment and hosting |

---

## 🏗️ System Architecture

```mermaid
graph TD
    Fans[Fans] --> |Interact| FanPortal[Fan Portal]
    FanPortal --> |Read/Write| DB[(Supabase Database)]
    
    DB <--> |Real-time Sync| ManagerPortal[Manager Portal]
    DB <--> |Real-time Sync| VolunteerPortal[Volunteer Portal]
    
    Gemini[Gemini AI] <--> |Context & Generation| ManagerPortal
    Gemini <--> |Incident Briefs & Chat| VolunteerPortal
    Gemini <--> |Chat Assistant| FanPortal
    
    VolunteerPortal --> |Action| EmergencyResolution[Emergency Resolution]
```

---

## 🔄 Emergency Workflow

```mermaid
sequenceDiagram
    participant F as Fan
    participant DB as Supabase
    participant M as Manager
    participant V as Volunteer

    F->>DB: Reports emergency via Portal
    DB-->>M: Real-time notification triggered
    M->>DB: Assigns nearest Volunteer
    DB-->>V: Receives assignment & AI Incident Brief
    V->>DB: Updates status (Accepted -> On Scene)
    DB-->>F: Real-time status update received
    V->>DB: Resolves incident & logs notes
    DB-->>M: Incident marked as resolved
    DB-->>F: Final resolution notification
```

---

## 🚀 Installation

Clone the repository and install dependencies:

```bash
git clone https://github.com/your-username/fifaiq.git
cd fifaiq
npm install
npm run dev
```

---

## ⚙️ Environment Variables

Create a `.env.local` file in the root directory and configure the following variables:

```env
GEMINI_API_KEY=

NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

---

## 🎮 Demo Access

> **Note:** Anyone can create a Fan account using the public **Sign Up** page. 

Manager and Volunteer accounts are pre-created exclusively for hackathon judges to evaluate the restricted portals. **Note: All passwords have been updated for security.**

| Role | Username | Password |
|------|----------|----------|
| **Manager** | `manager@gmail.com` | `Password@123` |
| **Volunteer** | `volunteer@gmail.com` | `Password@123` |
| **Fan** (Demo) | `fan1@gmail.com` | `Password@123` |

---

## 📸 Screenshots

<details>
<summary><b>Click to expand Screenshots</b></summary>

- **Login Page:** ![Login Page](Screenshots/login.png)
- **Fan Dashboard:** ![Fan Dashboard](Screenshots/Fan%20dashboard.png)
- **AI Fan Assistant:** ![AI Fan Assistant](Screenshots/Assistant%20fan.png)
- **Volunteer Dashboard:** ![Volunteer Dashboard](Screenshots/Volunteer%20dashboard.png)
- **Volunteer AI Assistant:** ![Volunteer AI Assistant](Screenshots/Volunteer%20assistant.png)
- **Manager Dashboard:** ![Manager Dashboard](Screenshots/localhost_3000_dashboard_manager.png)
- **Notifications:** ![Notifications](Screenshots/Notifications.png)

</details>

---

## 🔮 Future Enhancements

- **Real-time Crowd Heatmaps:** Utilizing live camera feeds to map congestion.
- **IoT Sensor Integration:** Automated anomaly detection from stadium infrastructure.
- **Voice-enabled AI Assistant:** Allowing hands-free fan interaction.
- **Mobile Application:** Dedicated iOS and Android native apps for lower latency.
- **Predictive Crowd Analytics using Computer Vision:** Utilizing advanced AI to forecast and preemptively manage stadium flow.

---

## 🏆 Acknowledgement

Built by Devadharshini K as an individual submission for the Google Prompt Wars Challenge, demonstrating how Google Gemini AI can transform stadium operations for the FIFA World Cup 2026.
