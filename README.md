# 🌿 EchoLeaf — AI-Powered Forest Surveillance & Environmental Intelligence

**Hear the Echo of Every Leaf.**

EchoLeaf is an AI-powered environmental monitoring platform designed to detect illegal forest clearing and monitor critical forest ecosystems using satellite intelligence, machine learning, and interactive analytics.

By combining Sentinel-1 Synthetic Aperture Radar (SAR) and Sentinel-2 optical satellite data, EchoLeaf aims to identify changes in forest cover, analyze vegetation health, and support faster environmental decision-making.

## 🚀 Live Demo

- **Website:** [https://echo-leaf.vercel.app/](https://echoleaff.netlify.app/)
- **GitHub Repository:** https://github.com/sriramarulnathan1/ECHO-LEAF

## ✨ Key Features

- **Satellite-Based Forest Surveillance:** Combines Sentinel-1 radar and Sentinel-2 optical imagery for forest monitoring.
- **Deforestation Detection:** Designed to identify suspicious forest-cover changes and potential illegal clearing.
- **Multi-Region Monitoring:** Features monitoring zones across important Indian forest ecosystems.
- **Vegetation Analytics:** Includes vegetation health monitoring and timeline comparison concepts.
- **AI Surveillance Assistant:** An integrated AI chatbot designed to answer questions about satellite observations, forest alerts, spectral analysis, and ranger protocols.
- **User Authentication:** Supports Google OAuth and email/password authentication through Supabase.
- **Interactive Interface:** Responsive visual experience with animated components and interactive navigation.

## 🌍 Monitored Forest Regions

EchoLeaf features surveillance zones covering:

1. Hasdeo Arand Forest — Chhattisgarh
2. Korba North Forest Division — Chhattisgarh
3. Saranda Forest Reserve — Jharkhand
4. Keonjhar Joda–Barbil Mining Corridor — Odisha
5. Similipal Tiger Reserve — Odisha
6. Hindol Forest Range — Odisha
7. Wayanad Western Ghats — Kerala
8. Dampa Landscape — Mizoram

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Development and build tooling |
| JavaScript / TypeScript | Application logic |
| Tailwind CSS | Styling |
| Framer Motion | Animations |
| Supabase | Authentication and backend services |
| Supabase Edge Functions | Secure AI backend integration |
| OpenAI API | AI assistant integration |

## 🏗️ Project Architecture

```text
ECHO-LEAF/
│
├── public/
│   ├── images/
│   └── originkit/
│
├── src/
│   ├── components/
│   │   ├── AscendPage.jsx
│   │   ├── AccountPage.jsx
│   │   ├── EchoLeafAi.jsx
│   │   ├── RadarLogo.jsx
│   │   └── ui/
│   │
│   ├── lib/
│   │   └── supabase.js
│   │
│   ├── App.jsx
│   └── main.jsx
│
├── supabase/
│   └── functions/
│       └── ai-assistant/
│
├── package.json
└── vite.config.js
```

*Note: This is a simplified representation of the project structure.*

## ⚙️ Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/sriramarulnathan1/ECHO-LEAF.git
cd ECHO-LEAF
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_publishable_key
```

Configure your Supabase project and enable the required authentication providers.

### 4. Start the development server

```bash
npm run dev
```

### 5. Build for production

```bash
npm run build
```

### 6. Preview production build

```bash
npm run preview
```

## 🤖 AI Assistant Setup

EchoLeaf includes an AI-powered surveillance copilot.

The frontend communicates with a Supabase Edge Function named `ai-assistant`.

Deploy the function using:

```bash
supabase functions deploy ai-assistant
```

Configure the required OpenAI API secret securely in Supabase. Never expose private API keys in frontend environment variables.

## 🔐 Authentication

EchoLeaf uses Supabase Authentication to provide:

- Google OAuth login.
- Email and password registration.
- User login and logout.
- Session management.

## 🎯 Project Objectives

- Improve forest monitoring through satellite intelligence.
- Support early identification of potential deforestation.
- Combine radar and optical observations for environmental analysis.
- Make environmental information accessible through interactive analytics.
- Provide an AI-assisted interface for understanding surveillance information.

## 🔮 Future Enhancements

- Real-time satellite imagery integration.
- Advanced machine learning-based deforestation classification.
- Automated forest-loss alerts.
- GIS-based monitoring and visualization.
- Historical vegetation change analysis.
- Ranger notification and incident reporting workflows.

## 👨‍💻 Project Information

**Project:** EchoLeaf  
**Domain:** Environmental Intelligence & Smart Agriculture  
**Focus:** AI-powered forest surveillance and deforestation detection  
**Event:** Hypnexis Hackathon — Manipal University Jaipur

---

**EchoLeaf — Protecting forests through intelligent technology. 🌱**
