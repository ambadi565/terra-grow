# Terra - Plant Care Community App

A modern React application for plant enthusiasts to track their gardens, get AI-powered plant care advice, and connect with a community of fellow gardeners.

## Features

- 🌱 **Plant Care Tracking**: Monitor your garden with personalized care schedules
- 🤖 **AI Plant Doctor**: Get instant diagnosis and care tips using Google Gemini AI
- 👥 **Community**: Share plant photos, ask questions, and connect with other gardeners
- 📚 **Plant Library**: Comprehensive database of plants with care instructions
- 🌤️ **Weather Integration**: Get weather-based watering reminders
- 🎨 **Virtual Garden**: Visualize your plants in a 3D space

## Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd terra
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Firebase Setup** (Required for Community features)
   - Create a Firebase project at [https://console.firebase.google.com/](https://console.firebase.google.com/)
   - Enable Authentication (Email/Password)
   - Enable Firestore Database
   - Enable Storage
   - Copy your Firebase config and create a `.env` file:
     ```bash
     cp .env.example .env
     ```
     Fill in your Firebase configuration values in `.env`

4. **API Keys Setup**
   - Get OpenWeatherMap API key for weather features
   - Get Google Gemini API key for AI features
   - Add these to your `.env` file

5. **Run the development server**
   ```bash
   npm run dev
   ```

## Tech Stack

- **Frontend**: React 19, Vite, React Router
- **Backend**: Firebase (Auth, Firestore, Storage)
- **AI**: Google Gemini 2.5 Flash
- **Weather**: OpenWeatherMap API
- **Icons**: Lucide React
- **Styling**: CSS with CSS Variables

## Project Structure

```
src/
├── api/           # External API integrations
├── components/    # Reusable UI components
├── context/       # React Context providers
├── data/          # Static data files
├── pages/         # Page components
├── services/      # Business logic and Firebase services
└── assets/        # Images and static assets
```