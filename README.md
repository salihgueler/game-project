# Game Project

A web-based game built with React, TypeScript, Vite, Tailwind CSS, and shadcn/ui components.

## Tech Stack

- **React** - UI library
- **TypeScript** - Type-safe JavaScript
- **Vite** - Fast build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - Beautiful, accessible UI components

## Getting Started

### Prerequisites

- Node.js 20.19+

### Installation

```bash
npm install
```

### Development

Start the development server:

```bash
npm run dev
```

The app will be available at `http://localhost:5173/`

### Build

Build for production:

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Features

- Hexagonal tile-based game board with multiple difficulty levels
- Multiple question types: multiple choice, coding challenges, and general knowledge
- Scoring system with streak-based bonus multipliers (2x at 3+ streak)
- Persistent leaderboard using localStorage, pre-populated with mock players
- Player profile setup with avatar selection and difficulty preferences
- Backend integration with the Quest game-engine API for questions, answer evaluation, and game lifecycle

## Backend Integration

The frontend connects to the [Quest game-engine](../game-engine/) backend for:

- Event joining via access codes
- Player profile creation
- Game session management (start/end)
- Question fetching and answer evaluation (including LLM-based grading for general knowledge)

By default, the API base URL is `http://127.0.0.1:5001`. Override it with the `VITE_API_BASE_URL` environment variable:

```bash
VITE_API_BASE_URL=http://your-backend:5001 npm run dev
```

## Project Structure

```
game-project/
├── src/
│   ├── components/
│   │   ├── game/        # Game components, logic, and leaderboard
│   │   └── ui/          # shadcn/ui components
│   ├── lib/             # Utility functions
│   ├── App.tsx          # Main app with screen routing
│   ├── main.tsx         # Entry point
│   └── index.css        # Global styles with Tailwind
├── public/              # Static assets
└── dist/                # Production build output
```

## Adding shadcn/ui Components

To add more UI components:

```bash
npx shadcn@latest add [component-name]
```

Example:

```bash
npx shadcn@latest add dialog
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
