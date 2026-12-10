# ClosetIQ — AI Wardrobe & Outfit Builder

A full-stack TypeScript web application for cataloging clothing, discovering wardrobes, and generating outfit suggestions from clothes you already own.

## Features
- Clothing photo analysis and editable metadata using Gemini
- Occasion-based outfit recommendations grounded in wardrobe item IDs
- Firebase Authentication and Firestore-backed wardrobes
- Social profiles, following, saving and catalog search
- Responsive dark interface

## Architecture
React 19 + TypeScript + Vite + Tailwind CSS on the client; Express + Gemini SDK on the server; Firebase Authentication and Cloud Firestore for persistence. AI requests pass through the server so the Gemini key is not bundled into the client.

## Local setup
1. Install Node.js 22+ and run `npm ci`.
2. Copy `.env.example` to `.env` and supply your Gemini API key. Set `GEMINI_MODEL` to an available model if necessary.
3. Configure `firebase-applet-config.json` for your Firebase project, enable email/password and Google authentication, and configure authorized domains. Review and deploy `firestore.rules` to the configured database.
4. Run `npm run dev` and open http://localhost:3000.

## Checks and deployment
Run `npm run lint` (TypeScript checking), then `npm run build` and `npm start`. The Express server serves both the built client and AI endpoints. Vite preview alone does not serve the AI endpoints.

## Before public deployment
Add server-side Firebase ID-token verification, rate limiting and quotas to AI endpoints. Review Firestore rules, especially public profile email exposure and social counter permissions. Move images to object storage for larger wardrobes. Live weather is not integrated. Verify Firebase rules with emulator tests and run end-to-end authentication, upload, search and recommendation tests. No performance or user-count claims are made here.
