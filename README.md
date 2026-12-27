# Exercise Tracker

A simple web app for listing exercises and checking them off each day.

## Features
- Sign up and log in
- Add, edit and delete exercises (reps or seconds)
- Daily checklist with a progress bar
- Streak and last 7 days view

## Built with
React (Vite) and Supabase

## Run it on your computer
1. Run `npm install`
2. Create `.env.local` with `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`
3. In Supabase, create the `exercises` and `completions` tables with their security rules
4. Run `npm run dev`
