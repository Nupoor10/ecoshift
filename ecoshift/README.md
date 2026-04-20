# EcoShift 🌍

**EcoShift** is a personalized sustainability platform that empowers individuals to bridge the gap between environmental awareness and tangible action. By leveraging AI-driven insights and a gamified habit-tracking ecosystem, EcoShift transforms the daunting task of reducing one’s carbon footprint into a rewarding daily ritual.

## 🚀 The Mission
Most carbon calculators are static tools that leave users with a "big number" but no roadmap. EcoShift solves the **intention-action gap** by:
1.  **Diagnosing:** Analyzing lifestyle data across Diet, Transport, Energy, and Waste.
2.  **Personalizing:** Using Google Gemini AI to generate bespoke "Habit Swaps" tailored to specific user data.
3.  **Tracking:** Providing a real-time commitment dashboard to log daily progress.
4.  **Gamifying:** Incentivizing sustainable living through points, badges, and rewards.

## ✨ Key Features
* **AI-Powered Personalization:** Integrates Google Gemini to analyze footprint data and provide context-aware lifestyle recommendations.
* **Food Miles Tracker:** A unique transparency tool that uses AI to break down recipes into ingredients, estimate their global origins, and suggest local alternatives.
* **Impact Dashboard:** High-performance visualizations built with React to track CO2 reduction over time.
* **Green Finder Map:** Localized search for recycling centers and donation shops to make waste reduction actionable.
* **Gamified UX:** A full XP and badge system managed via Supabase to drive long-term user retention.

## 🛠️ Tech Stack
* **Frontend:** [React](https://reactjs.org/) + [Vite](https://vitejs.dev/)
* **Backend:** [Supabase](https://supabase.com/) (PostgreSQL, Auth, Realtime)
* **AI Engine:** [Google Gemini API](https://ai.google.dev/)
* **Styling:** Tailwind CSS

## 🏗️ Architecture & Logic
* **The Intelligence Layer:** Instead of a static database of tips, EcoShift feeds user footprint JSON into Gemini. This allows the app to understand that a frequent flyer needs different strategies than a daily commuter.
* **Real-time Infrastructure:** Leveraging Supabase’s PostgreSQL triggers, user actions instantly update carbon metrics and point totals across the UI.
* **Inference Engine:** The "Food Miles" feature uses Gemini to bridge the gap between a simple dish name and complex global logistics data.

## 🚥 Getting Started

### Prerequisites
- Node.js (v18+)
- A Supabase account
- A Google AI (Gemini) API Key

### Installation
1.  **Clone the repository:**
    ```bash
    git clone https://github.com/yourusername/ecoshift.git
    cd ecoshift
    ```
2.  **Install dependencies:**
    ```bash
    npm install
    ```
3.  **Environment Variables:**
    Create a `.env` file in the root directory:
    ```env
    VITE_SUPABASE_URL=your_supabase_url
    VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
    VITE_GEMINI_API_KEY=your_google_gemini_key
    ```
4.  **Run the Development Server:**
    ```bash
    npm run dev
    ```

## 📄 License
Distributed under the MIT License.
