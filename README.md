Clinic Management System

A full-stack clinic app built with FastAPI and React. It lets you manage patients, doctors, and appointments with secure authentication.

Features
User login (JWT-based)
Add, view, and delete patients
Add doctors and assign appointments
Book appointments with date & time
Clean and responsive UI
Tech Stack

Backend: FastAPI, SQLAlchemy, SQLite
Frontend: React, Tailwind CSS

Run Locally
# Backend
cd clinic-api
pip install -r requirements.txt
uvicorn main:app --reload


# Frontend
cd clinic-frontend
npm install
npm run dev

Demo
You can register a new user or use existing credentials if available.

Note
This is a demo project. Data may reset on redeploy since SQLite is used.

Author
Maher Siddiqui
