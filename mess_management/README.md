# Mess Management System

A web-based Mess Management System designed to manage student meals, payments, attendance, and admin controls efficiently. This system helps automate daily mess operations and reduces manual work.

---

## Features

### Student Panel
- Student Registration and Login
- View Active Meal Plan
- Daily Meal Confirmation (Breakfast, Lunch, Dinner)
- Cancel Meal at least 2 hours before meal time
- View Meal History
- Leave Request System
- Notifications for Approval/Rejection
- Forgot Password Option

### Admin Panel
- Dashboard with Daily Meal Forecast
- Student Management (Add, Update, Remove Students)
- Meal Plan Management
- Auto Mark Present for Paid Students
- Attendance Tracking
- Leave Approval System
- Meal Cancellation Tracking
- Reports on Meal Usage and Deducted Days
- Notification System

---

## Tech Stack

- Backend: Django (Python)
- Frontend: HTML, CSS, JavaScript, Bootstrap
- Database: SQLite / PostgreSQL
- Authentication: Django Auth System

---

## Installation

### 1. Clone the Repository
```bash
cd mess_management
python -m venv venv
pip install -r requirements.txt
python manage.py makemigrations
python manage.py migrate


python manage.py createsuperuser

python manage.py runserver



mess_management/
│
├── core/
│   ├── models.py
│   ├── views.py
│   ├── urls.py
│   ├── admin.py
│   └── migrations/
│
├── templates/
├── static/
├── manage.py
└── db.sqlite3
Future Enhancements
Mobile App Version

Online Payment Gateway

QR Code Attendance

AI-Based Meal Prediction

Feedback & Rating System

Diet & Allergy Management

Author
Developed by Namasvi Patel
Internship Project – Mess Management System

License
This project is for educational and internship purposes only.

