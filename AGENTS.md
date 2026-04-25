# PosturePulse Agent Instructions

This file contains persistent instructions for the Antigravity agent (the AI building this app).

## Project Context
- **Name**: PosturePulse
- **Stack**: React + Vite + Tailwind CSS + MediaPipe Pose
- **Goal**: Real-time ergonomics coaching with privacy-first local processing.

## Coding Standards
- Use **TypeScript** for all new files.
- Prefer **functional components** and hooks.
- Use **Tailwind CSS** for all styling.
- Keep performance in mind (throttle camera frames, use lite models).

## Feature Roadmap
- [x] Basic Pose Estimation
- [x] Posture Scoring Logic
- [x] AI Coaching Integration
- [ ] Weekly PDF Reports (Antigravity Twist)
- [ ] Multi-user profiles (Firebase)

## Antigravity Integration
To use the Antigravity agent effectively:
1. **Describe the "What"**: Tell the agent what feature you want (e.g., "Add a dark mode").
2. **Review the "How"**: The agent will explain its plan before executing.
3. **Iterate**: If something isn't right, just say "The camera is still lagging" and the agent will fix it.
