# Doctor Tracker — Backend API

## Description
Doctor Tracker is a secure admin API for managing doctors and their patients, with JWT authentication, server-side search/filter/pagination, and dashboard aggregation for charts. It is the standalone Express/MongoDB backend for the separate Next.js frontend.

## Live API
- https://doctor-tracker-backend-wine.vercel.app (health: /api/health)
- Frontend: https://doctor-tracker-frontend-virid.vercel.app

## Demo credentials
- Email: `admin@doctortracker.demo`
- Password: `Doctor@123`

## Setup Guide
1. `npm install`
2. Copy `.env.example` to `.env` and set `MONGODB_URI` (MongoDB Atlas), `JWT_SECRET`, `CLIENT_URL`.
3. `npm run seed` (creates demo admin; seeds 16 doctors + 72 patients only if empty)
4. `npm run dev` — API at `http://localhost:5000`, health at `/api/health`.
5. Tests: `npm test` (uses in-memory MongoDB, no Atlas needed).

## System Architecture
Next.js frontend → REST (`/api/auth`, `/api/doctors`, `/api/patients`, `/api/dashboard`) → Express routes → Mongoose models (`User`, `Doctor`, `Patient`) → MongoDB Atlas. All resource routes require `Authorization: Bearer <JWT>`. List endpoints accept `search`, `from`, `to`, `page`, `limit`, plus `specialization`/`hospital` (doctors) or `condition`/`doctor` (patients), and return `{items,page,limit,total,totalPages}`.

## Technical Decisions
1. **Server-side pagination + indexes over client-side filtering:** queries stay fast as records grow; text/compound indexes on name, specialization, condition, doctor and `createdAt` support search, filters and date sorting without full collection scans.
2. **Stateless JWT (Bearer) over server sessions:** the frontend and API deploy as separate Vercel projects, so a signed token avoids shared session storage and scales horizontally; passwords are bcrypt-hashed and never returned.

## Visual Evidence
Screenshots live in the frontend README (desktop + mobile), since this repo is API-only.
