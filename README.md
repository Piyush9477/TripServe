# TripServe

## Table of Contents
 
- [About the Project](#-about-the-project)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Getting Started](#-getting-started)
- [API Reference](#-api-reference)
- [Project Structure](#-project-structure)
- [Environment Variables](#-environment-variables)
---
 
## About the Project
 
**TripServe** is a two-sided travel service marketplace. Customers can sign up (with OTP email verification), browse service types, and place bookings. Vendors register their business, browse all pending bookings, accept them, and mark them as delivered after completion.
 
The booking progresses through a clear status pipeline:
 
```
Customer Books → PENDING → Vendor Accepts → ACCEPTED → Vendor Delivers → DELIVERED
```
 
---
 
## Features
 
### Customer
- **Sign up with OTP** — email OTP is generated and sent; account activates only after verification
- **Login** — JWT-based session, persisted across page reloads
- **Book a service** — choose from Hotel, Flight, Tour Package, Car Rental, or Cruise
- **Live dashboard** — track all bookings and their real-time status
- **Summary stats** — total, pending, accepted, and delivered bookings at a glance
### Vendor
- **Register business** — include business name and service category
- **Browse available bookings** — see all pending bookings from customers
- **Accept a booking** — instantly claim and lock a booking
- **Mark as delivered** — close out completed services
- **Earnings tracker** — total revenue from delivered services
### Auth & Security
- Passwords hashed with **bcryptjs** (12 rounds)
- **JWT** tokens (7-day expiry) stored in localStorage
- **Role-based route guards** on both frontend (React) and backend (Express middleware)
- OTP expires in **10 minutes**
---
 
## Tech Stack
 
| Layer | Technology |
|---|---|
| **Frontend** | React 18, Vite, React Router v6, Axios |
| **State Management** | React Context API |
| **UI / Styling** | CSS, Lucide React icons |
| **Notifications** | react-hot-toast |
| **Backend** | Node.js, Express 5 |
| **Database** | MongoDB Atlas |
| **Authentication** | JSON Web Tokens (JWT), bcryptjs |
| **Email / OTP** | Nodemailer (Gmail) |
| **Deployment** | Vercel (frontend) + Render (backend) | 
---
 
## Getting Started
 
### Prerequisites
 
- Node.js v18+
- npm v9+
- A [MongoDB Atlas](https://mongodb.com/atlas) account
### 1. Clone the repository
 
```bash
git clone https://github.com/Piyush9477/TripServe.git
cd tripserve
```
 
### 2. Set up the Backend
 
```bash
cd backend
npm install
```
 
Create a `.env` file inside `backend/`:
 
```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_super_secret_key
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_gmail_app_password
NODE_ENV=development
```
 
> **Gmail OTP setup**: enable 2FA on your Google account → generate an [App Password](https://myaccount.google.com/apppasswords) → use it as `EMAIL_PASS`.
 
Start the server:
 
```bash
npm start
```
 
Backend runs at `http://localhost:5000`
 
### 3. Set up the Frontend
 
```bash
cd ../frontend
npm install
```
 
Create a `.env` file inside `frontend/`:
 
```env
VITE_API_URL=http://localhost:5000/api
```
 
```bash
npm run dev
```
 
Frontend runs at `http://localhost:5173`
 
---
 
## API Reference
 
### Auth — `/api/auth`
 
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/customer/signup` | ❌ | Register customer, send OTP to email |
| `POST` | `/customer/verify-otp` | ❌ | Verify OTP, activate account + issue token |
| `POST` | `/vendor/signup` | ❌ | Register vendor (instant, no OTP) |
| `POST` | `/login` | ❌ | Login for customer or vendor |
| `GET` | `/me` | ✅ JWT | Get currently logged-in user |
 
### Bookings — `/api/bookings`
 
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/` | ✅ Customer | Create a new booking |
| `GET` | `/my` | ✅ Customer | Get all my bookings |
| `GET` | `/pending` | ✅ Vendor | Get all unassigned pending bookings |
 
### Vendor — `/api/vendor`
 
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/bookings` | ✅ Vendor | Dashboard: my bookings + all pending |
| `PUT` | `/bookings/:id/accept` | ✅ Vendor | Accept a pending booking |
| `PUT` | `/bookings/:id/deliver` | ✅ Vendor | Mark accepted booking as delivered |
 
---
 
## Project Structure
 
```
tripserve/
│
├── backend/
│   ├── middleware/
│   │   └── auth.js             # JWT protect + role-based authorize
│   ├── models/
│   │   ├── User.js             # Customer & Vendor schema, password hashing
│   │   └── Booking.js          # Booking schema with status pipeline
│   ├── routes/
│   │   ├── auth.js             # Signup (OTP flow), Login
│   │   ├── bookings.js         # Customer booking operations
│   │   └── vendor.js           # Vendor accept + deliver operations
│   ├── utils/
│   │   └── otp.js              # OTP generation + Nodemailer email sender
│   ├── server.js               # Express app entry point
│   └── package.json
│
└── frontend/
    └── src/
        ├── components/
        │   ├── Navbar.jsx          # Sticky nav with role-aware links
        │   └── ProtectedRoute.jsx  # Route guard (auth + role check)
        ├── context/
        │   └── AuthContext.jsx     # Global auth state via React Context
        ├── pages/
        │   ├── Home.jsx                # Landing page (MakeMyTrip style)
        │   ├── Login.jsx               # Tabbed customer/vendor login
        │   ├── CustomerSignup.jsx      # 2-step OTP signup flow
        │   ├── VendorSignup.jsx        # Vendor registration form
        │   ├── CustomerDashboard.jsx   # Book + track services
        │   └── VendorDashboard.jsx     # Accept + deliver bookings
        ├── api.js                  # Axios instance + all API call functions
        ├── App.jsx                 # Router + protected route setup
        └── main.jsx                # React entry point
```
 
---
 
## 🔒 Environment Variables
 
### `backend/.env`
 
| Variable | Description | Required |
|---|---|---|
| `PORT` | Server port (default: 5000) | No |
| `MONGO_URI` | MongoDB Atlas connection string | Yes |
| `JWT_SECRET` | Secret key for signing JWT tokens | Yes |
| `EMAIL_USER` | Gmail address for sending OTP | No* |
| `EMAIL_PASS` | Gmail App Password | No* |
| `FRONTEND_URL` | Frontend URL for CORS | No |
| `NODE_ENV` | `development` or `production` | No |
 

### `frontend/.env`
 
| Variable | Description | Required |
|---|---|---|
| `VITE_API_URL` | Backend API base URL | Yes |
 
---