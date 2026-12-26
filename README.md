
# RepTogether

### Small steps. Stronger together.

## Live Application

https://reptogether.vercel.app/

No installation or mandatory registration required.

RepTogether is an AI-powered, mobile-first fitness application designed to help beginners build consistent fitness habits through personalized workout missions, supportive AI coaching, and shared progress with friends.

## Problem Statement

Many fitness beginners struggle to stay consistent because of intimidating workouts, unrealistic expectations, and a lack of motivation.

RepTogether encourages progress rather than perfection through achievable daily movement goals and positive social accountability.

## Key Features

- Guest onboarding without mandatory registration
- Personalized fitness goals
- Daily 5, 10, and 15-minute workout missions
- AI-powered Comeback Coach using Google Gemini
- Energy-based personalized workout recommendations
- Friend squads with unique invitation codes
- Real-time shared squad progress
- Personal workout history and progress dashboard
- Beginner-friendly fallback missions
- Mobile-first responsive interface

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Full-stack application framework |
| TypeScript | Type-safe development |
| Tailwind CSS | Responsive user interface |
| Firebase Authentication | Anonymous authentication |
| Cloud Firestore | Real-time squad data |
| Google Gemini API | AI-generated fitness missions |
| Lucide React | Interface icons |
| Local Storage | Personal profile and workout history |
| Vercel | Deployment platform |

## Project Structure

    src/
    ├── app/
    │   ├── api/
    │   │   └── coach/
    │   │       └── route.ts
    │   ├── globals.css
    │   ├── layout.tsx
    │   └── page.tsx
    ├── components/
    │   ├── Coach.tsx
    │   ├── Dashboard.tsx
    │   └── Squad.tsx
    └── lib/
        └── firebase.ts

## Getting Started

### Prerequisites

- Node.js
- npm
- Firebase project
- Google Gemini API key

### Installation

    git clone https://github.com/Krishna5256/reptogether.git
    cd reptogether
    npm ci

### Environment Variables

Create a `.env.local` file in the project root.

    NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
    NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
    NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
    NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
    NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
    GEMINI_API_KEY=your_gemini_api_key
    GEMINI_MODEL=gemini-3.5-flash-lite

Enable Anonymous Authentication and configure Cloud Firestore with appropriate security rules.

### Run Locally

    npm run dev

Open http://localhost:3000 in your browser.

### Production Build

    npm run build
    npm start

## AI Integration

The AI Comeback Coach generates beginner-friendly movement missions based on:

- Fitness goal
- Current energy level
- Available workout duration
- Recent workout consistency

Generated exercises are validated against an approved exercise list. If the AI service fails, the application provides a predefined fallback mission.

## Security and Safety

- Gemini API key is stored server-side.
- Environment files are excluded from Git.
- API requests and generated missions are validated.
- Basic in-memory API rate limiting is implemented.
- Firestore security rules restrict member data access.
- Workout recommendations are not medical advice.

## Current Limitations

- Personal workout history is stored locally in the browser.
- Workout completion is self-reported.
- One active squad per browser.
- Squad progress synchronizes when the squad screen is opened.
- In-memory rate limiting is not distributed across server instances.

## Future Improvements

- Cross-device personal progress synchronization
- Custom squad challenges
- Optional workout reminders
- Distributed API rate limiting
- User feedback and usability testing

## Developer

**U J Krishna**

B.E. Information Science and Engineering

GitHub: https://github.com/Krishna5256

Developed for the AI Product Development and Agentic AI Internship Round 2 Challenge.

**Every rep moves you forward.**
