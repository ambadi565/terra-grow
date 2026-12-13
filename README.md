# Terra — plant care that fits your life

Terra is a React web app for people who want plants at home but keep losing them. It learns how you live, recommends plants that suit your space and routine, helps you look after them, and connects you with other plant owners.

## Features

- 🧭 **Onboarding**: seven short steps cover your watering habits, free time, room, sunlight, windows and lifestyle (pets, travel).
- ✨ **Recommendations**: every plant in the library is scored against your profile and shown with the reasons it fits, such as “Pet-safe” or “Great for beginners”.
- 🌱 **My Garden**: track the plants you own, log watering and see which ones need water.
- 🤖 **AI Plant Doctor**: chat or upload a photo for a diagnosis from Google Gemini 2.5 Flash; answers can be read aloud with ElevenLabs.
- 👥 **Community**: post photos, ask questions, like and comment, backed by Firestore.
- 📚 **Plant Library**: 99 plants with care guides, filterable by pet-safe, medicinal, air-purifying and difficulty.
- 🪴 **Virtual Garden**: lay plants out on a 2D room plan before you buy.
- 🌬️ **Air Quality**: an indoor air score estimated from your plants, windows and sunlight, with tips to raise it.
- 🎓 **Knowledge Hub**: articles and guides by category.
- 🌤️ **Weather**: local conditions by city or browser location.
- 🌗 Light and dark themes.

## Getting started

You need Node.js 20.19 or later.

```bash
npm install
cp .env.example .env
npm run dev
```

Then open the address Vite prints (usually http://localhost:5173).

### Firebase

Sign-in and the community need a Firebase project:

1. Create a project in the [Firebase console](https://console.firebase.google.com/).
2. Turn on **Authentication** with the Email/Password provider.
3. Create a **Firestore** database.
4. Add a web app and copy its config values into `.env`.

### Environment variables

| Variable | Needed for | Required |
|---|---|---|
| `VITE_FIREBASE_*` (six values) | Sign-in, profiles, community | Yes |
| `VITE_GEMINI_API_KEY` | AI Plant Doctor | For the chat |
| `VITE_WEATHER_API_KEY` | Live weather from OpenWeatherMap | No: sample weather is shown without it |
| `VITE_ELEVENLABS_API_KEY` | Reading answers aloud | No |

`.env` is git-ignored; never commit real keys.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Build for production into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint |

## Tech stack

- **Frontend**: React 19, Vite 7, React Router 7, Lucide icons, plain CSS with variables
- **Backend**: Firebase Authentication and Cloud Firestore
- **AI**: Google Gemini 2.5 Flash
- **Voice**: ElevenLabs text-to-speech
- **Weather**: OpenWeatherMap

Pages are lazy-loaded and Firebase is built into its own chunk, so the first download stays small.

## Project structure

```
src/
├── api/          # Firebase setup, ElevenLabs, and Vercel serverless functions
├── components/   # Shared layout
├── context/      # Auth, user profile, garden and theme providers
├── data/         # Plant database and country list
├── pages/        # One component per route
├── services/     # Recommendations, AI, weather and community logic
└── utils/        # Image helpers
```

## Known limitations

- **API keys in the browser.** The Gemini and ElevenLabs keys are read with `VITE_` variables, so they are shipped to every visitor. Before deploying publicly, move these calls behind a server route; `src/api/gemini.js` is a starting point.
- **Garden stored locally.** Your garden and care log are saved in the browser’s `localStorage`, so they don’t follow you to another device.
- **Plant tagging** on community posts is not built yet.
