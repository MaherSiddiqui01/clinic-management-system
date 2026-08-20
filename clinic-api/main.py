import models
from fastapi import FastAPI, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel
from database import engine, Base, SessionLocal
from sqlalchemy.orm import Session
from passlib.context import CryptContext
from jose import jwt
from datetime import datetime, timedelta
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)

import os

SECRET_KEY = os.getenv("SECRET_KEY", "secret")
ALGORITHM = "HS256"

security = HTTPBearer()

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except:
        raise HTTPException(status_code=401, detail="Invalid token")

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def hash_password(password: str):
    return pwd_context.hash(password)

def verify_password(plain, hashed):
    return pwd_context.verify(plain, hashed)

def create_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(hours=1)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

class Task(BaseModel):
    title: str
    completed: bool

tasks = []
task_id_counter = 1   # ID generator

@app.get("/")
def home():
    return {"message": "API is running"}

@app.get("/tasks")
def get_tasks():
    return tasks

@app.post("/tasks")
def create_task(task: Task):
    global task_id_counter
    new_task = {
        "id": task_id_counter,
        "title": task.title,
        "completed": task.completed
    }
    tasks.append(new_task)
    task_id_counter += 1
    return new_task

@app.delete("/tasks/{task_id}")
def delete_task(task_id: int):
    for task in tasks:
        if task["id"] == task_id:
            tasks.remove(task)
            return {"message": "Task deleted"}
    
    raise HTTPException(status_code=404, detail="Task not found")

class Patient(BaseModel):
    name: str
    age: int
    disease: str

patients = []
patient_id_counter = 1\

@app.post("/patients")
def create_patient(patient: Patient, db: Session = Depends(get_db),
                   user: dict = Depends(get_current_user)
                   ):
    new_patient = models.Patient(
        name=patient.name,
        age=patient.age,
        disease=patient.disease
    )
    db.add(new_patient)
    db.commit()
    db.refresh(new_patient)
    return new_patient

@app.get("/patients")
def get_patients(
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user)
):
    return db.query(models.Patient).all()

class Doctor(BaseModel):
    name: str
    specialization: str

doctors = []
doctor_id_counter = 1

@app.post("/doctors")
def create_doctor(doctor: Doctor, db: Session = Depends(get_db)):
    new_doctor = models.Doctor(
        name=doctor.name,
        specialization=doctor.specialization
    )
    db.add(new_doctor)
    db.commit()
    db.refresh(new_doctor)
    return new_doctor

@app.delete("/patients/{id}")
def delete_patient(
    id: int,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user)
):
    patient = db.query(models.Patient).filter(models.Patient.id == id).first()

    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    db.delete(patient)
    db.commit()

    return {"message": "patient deleted"}

@app.get("/doctors")
def get_doctors(db: Session = Depends(get_db)):
    return db.query(models.Doctor).all()

class Appointment(BaseModel):
    patient_id: int
    doctor_id: int
    date: str

appointments = []
appointment_id_counter = 1

@app.post("/appointments")
def create_appointment(appointment: Appointment, db: Session = Depends(get_db),
                       user: dict = Depends(get_current_user)
                       ):

    # check patient exists
    patient = db.query(models.Patient).filter(models.Patient.id == appointment.patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    # check doctor exists
    doctor = db.query(models.Doctor).filter(models.Doctor.id == appointment.doctor_id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")

    new_appointment = models.Appointment(
        patient_id=appointment.patient_id,
        doctor_id=appointment.doctor_id,
        date=appointment.date
    )

    db.add(new_appointment)
    db.commit()
    db.refresh(new_appointment)

    return new_appointment

@app.get("/appointments")
def get_appointments(db: Session = Depends(get_db),
                     user: dict = Depends(get_current_user)
                     ):
    results = db.query(models.Appointment, models.Patient, models.Doctor)\
        .join(models.Patient, models.Appointment.patient_id == models.Patient.id)\
        .join(models.Doctor, models.Appointment.doctor_id == models.Doctor.id)\
        .all()

    return [
        {
            "id": a.id,
            "patient": p.name,
            "doctor": d.name,
            "date": a.date
        }
        for a, p, d in results
    ]

@app.delete("/appointments/{id}")
def delete_appointment(id: int, db: Session = Depends(get_db),
                       user: dict = Depends(get_current_user)
                       ):
    appt = db.query(models.Appointment).filter(models.Appointment.id == id).first()

    if not appt:
        raise HTTPException(status_code=404, detail="Appointment not found")

    db.delete(appt)
    db.commit()

    return {"message": "deleted"}

class UserCreate(BaseModel):
    username: str
    password: str

@app.post("/register")
def register(user: UserCreate, db: Session = Depends(get_db)):
    try:
        hashed = hash_password(user.password)

        new_user = models.User(
            username=user.username,
            password=hashed
        )

        db.add(new_user)
        db.commit()
        db.refresh(new_user)

        return {"message": "User created"}

    except Exception as e:
        return {"error": str(e)}

@app.post("/login")
def login(user: UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.username == user.username).first()

    if not db_user or not verify_password(user.password, db_user.password):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    token = create_token({"sub": user.username})
    return {"access_token": token}