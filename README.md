# ✂️ Elegance Hair Studio
### Full-Stack Salon Booking & Management System

A modern, full-stack salon booking and management platform designed to simplify appointment scheduling and salon operations. Customers can explore services, select stylists, check availability, and book appointments online. Staff can manage their schedules and assigned appointments, while administrators have complete control over salon operations.

**Live Demo:** [Elegance Hair Studio](https://elegance-hair-studio-nine.vercel.app/)

**Backend API:** [Elegance Hair Studio API](https://elegance-hair-studio-api.onrender.com)

**API Health Check:** [Check API Status](https://elegance-hair-studio-api.onrender.com/api/health)

**GitHub Repository:** [SaeqaSultani/elegance-hair-studio](https://github.com/SaeqaSultani/elegance-hair-studio)

---

## 📑 Table of Contents

1. [Overview](#-overview)
2. [Key Features](#-key-features)
3. [User Roles & Permissions](#-user-roles--permissions)
4. [Technology Stack](#-technology-stack)
5. [System Architecture](#-system-architecture)
6. [Project Structure](#-project-structure)
7. [Live Deployment](#-live-deployment)
8. [Frontend Routes](#-frontend-routes)
9. [API Documentation](#-api-documentation)
10. [Database Design](#-database-design)
11. [Authentication & Security](#-authentication--security)
12. [Appointment Booking Workflow](#-appointment-booking-workflow)
13. [Installation & Setup](#-installation--setup)
14. [Environment Variables](#-environment-variables)
15. [Available Scripts](#-available-scripts)
16. [Database Migrations](#-database-migrations)
17. [Deployment Configuration](#-deployment-configuration)
18. [Error Handling](#-error-handling)
19. [Future Improvements](#-future-improvements)
20. [Author](#-author)
21. [Contributing](#-contributing)
22. [Show Your Support](#-show-your-support)

---

## 🌟 Overview

Elegance Hair Studio is a full-stack web application built to provide a seamless online booking experience and an efficient salon management system.

The platform connects customers, salon staff, and administrators through role-based dashboards and a centralized RESTful API.

The system is designed around three main areas:

- **Customer Experience:** Browse salon services, choose a stylist, view available time slots, and manage appointments.
- **Staff Management:** Access assigned appointments, manage permitted appointment statuses, and view working schedules.
- **Administration:** Manage customers, staff, services, appointments, working hours, time off, and salon settings.

The application features a luxury-inspired user interface with a responsive design and a refined cream, charcoal, and champagne-gold color palette.

## ✨ Key Features

### 👤 Customer Features

- Customer registration and login.
- Secure authentication and session management.
- View and update personal profile.
- Change account password.
- Browse available salon services.
- View service prices and estimated durations.
- Explore available stylists.
- Choose a specific stylist or select the first available stylist.
- View available appointment slots.
- Book appointments online.
- View personal appointment history.
- Cancel eligible appointments.
- Reschedule eligible appointments.
- Receive appointment-related email notifications.

### 💇 Staff Features

- Dedicated staff dashboard.
- View assigned appointments.
- View appointment details.
- Access personal staff profile.
- View assigned services.
- View working hours and availability.
- Update appointment statuses within authorized permissions.
- Mark eligible appointments as completed or no-show.

### 🛠️ Admin Features

- Dedicated admin dashboard.
- View dashboard statistics.
- Manage all appointments.
- Update appointment statuses.
- Create and manage salon services.
- Update service prices and durations.
- Activate and deactivate services.
- Create and manage staff profiles.
- Assign services to staff members.
- Activate and deactivate staff members.
- View and manage customer accounts.
- Activate and deactivate customers.
- Configure staff working hours.
- Configure one daily break period.
- Manage staff time-off schedules.
- Manage salon information and settings.

### 📅 Appointment Management

- Dynamic appointment availability.
- Automatic appointment end-time calculation.
- Staff-specific working-hour validation.
- Service-to-staff assignment validation.
- Break-time conflict prevention.
- Time-off conflict prevention.
- Appointment overlap prevention.
- Rescheduling validation.
- Database-level protection against overlapping reservations.

### 📧 Email Notifications

- SMTP-based email integration.
- Nodemailer email service.
- Appointment-related email notifications.
- Email delivery status tracking through `EmailLog`.

---

## 🔐 User Roles & Permissions

The application implements role-based access control (RBAC).

| Role | Permissions |
|---|---|
| `CUSTOMER` | Manage personal profile, browse services, book appointments, and manage personal reservations. |
| `STAFF` | View assigned appointments, access staff information, and perform authorized appointment status updates. |
| `ADMIN` | Manage salon operations, users, staff, services, appointments, schedules, and settings. |

### Authorization Rules

- Public registration creates customer accounts.
- Customers cannot assign themselves administrative privileges.
- Customers can only manage their own eligible appointments.
- Staff can only access appointments assigned to them.
- Staff appointment updates are restricted to authorized status transitions.
- Administrative operations require the `ADMIN` role.
- Backend middleware enforces permissions independently of frontend route protection.

---

## 🧰 Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| React | Component-based UI |
| TypeScript | Static typing |
| Vite | Development and build tooling |
| React Router | Client-side routing |
| Tailwind CSS | Responsive styling |
| TanStack Query | Server-state management |
| Axios | HTTP requests and API integration |
| React Hook Form | Form management |
| Zod | Schema validation |
| Lucide React | UI icons |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | REST API framework |
| TypeScript | Type safety |
| PostgreSQL | Relational database |
| Prisma ORM | Database access and migrations |
| Prisma PostgreSQL Adapter | PostgreSQL connectivity |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Zod | Request validation |
| Nodemailer | Email delivery |
| Helmet | HTTP security headers |
| CORS | Cross-origin resource sharing |
| dotenv | Environment configuration |

### Development & Deployment Tools

- Git
- GitHub
- Postman
- Visual Studio Code
- Vercel
- Render

---

## 🏗️ System Architecture

The application follows a client-server architecture.

```text
                  ┌─────────────────────────┐
                  │       Web Browser       │
                  │                         │
                  │ Customer / Staff / Admin│
                  └────────────┬────────────┘
                               │
                               ▼
                  ┌─────────────────────────┐
                  │      React Frontend    │
                  │       TypeScript       │
                  │          Vercel         │
                  └────────────┬────────────┘
                               │
                         HTTPS / REST
                               │
                               ▼
                  ┌─────────────────────────┐
                  │      Express API       │
                  │       Node.js           │
                  │        Render           │
                  └────────────┬────────────┘
                               │
                    ┌──────────┴──────────┐
                    │                     │
                    ▼                     ▼
          ┌──────────────────┐  ┌──────────────────┐
          │   PostgreSQL     │  │ SMTP / Nodemailer│
          │  Render Database │  │ Email Service    │
          └──────────────────┘  └──────────────────┘
```

### Request Lifecycle

1. A user interacts with the React frontend.
2. Axios sends an HTTP request to the Express API.
3. Express routes the request to the appropriate controller.
4. Authentication and authorization middleware verify access.
5. Zod validates incoming request data.
6. Service-layer logic processes business rules.
7. Prisma executes database operations.
8. The API returns a structured JSON response.

---

## 📁 Project Structure

```text
elegance-hair-studio/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   │   ├── auth/
│   │   │   ├── customer/
│   │   │   ├── staff/
│   │   │   └── admin/
│   │   ├── routes/
│   │   ├── types/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── .env.example
│   ├── package.json
│   └── vite.config.ts
│
├── server/
│   ├── prisma/
│   │   ├── migrations/
│   │   └── schema.prisma
│   │
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── validators/
│   │   ├── generated/
│   │   ├── app.ts
│   │   └── server.ts
│   │
│   ├── prisma.config.ts
│   ├── package.json
│   └── tsconfig.json
│
└── README.md
```

**Directory Responsibilities**

| Directory | Description |
|---|---|
| `client/src/api` | Axios configuration and API service functions |
| `client/src/components` | Reusable UI components |
| `client/src/context` | Shared application and authentication state |
| `client/src/pages` | Customer, staff, admin, and authentication pages |
| `client/src/routes` | Route definitions and protected navigation |
| `server/src/config` | Backend configuration |
| `server/src/controllers` | HTTP request handlers |
| `server/src/middleware` | Authentication and authorization |
| `server/src/routes` | Express API route definitions |
| `server/src/services` | Business logic and database operations |
| `server/src/validators` | Zod validation schemas |
| `server/prisma` | Database schema and migration history |

---

## 🚀 Live Deployment

The application is deployed using separate frontend and backend hosting services.

| Component | Platform | URL |
|---|---|---|
| Frontend | Vercel | [Open Application](https://elegance-hair-studio-nine.vercel.app/) |
| Backend | Render | [Open API](https://elegance-hair-studio-api.onrender.com) |
| Database | Render PostgreSQL | Private connection |
| Repository | GitHub | [Source Code](https://github.com/SaeqaSultani/elegance-hair-studio) |

### API Health Check

```http
GET https://elegance-hair-studio-api.onrender.com/api/health
```

Expected response:

```json
{
  "success": true,
  "message": "Elegance Hair Studio API is running"
}
```

> **Production Database:** The production database is separate from local development data. Applying migrations creates the database schema but does not automatically create an administrator account or demo records. Administrator provisioning must be performed through a secure setup process.

---

## 🧭 Frontend Routes

The application uses React Router with role-based route protection.

| Route | Access | Description |
|---|---|---|
| `/` | Public | Homepage |
| `/login` | Guest | User login |
| `/register` | Guest | Customer registration |
| `/dashboard` | Authenticated | Role-based dashboard redirect |
| `/customer/dashboard` | Customer | Customer dashboard |
| `/customer/profile` | Customer | Customer profile |
| `/book-appointment` | Customer | Appointment booking |
| `/staff/dashboard` | Staff | Staff dashboard |
| `/staff/profile` | Staff | Staff profile |
| `/staff/working-hours` | Staff | Staff schedule |
| `/admin/dashboard` | Admin | Admin dashboard |
| `/admin/appointments` | Admin | Appointment management |
| `/admin/services` | Admin | Service management |
| `/admin/staff` | Admin | Staff management |
| `/admin/working-hours` | Admin | Working-hour management |
| `/admin/time-off` | Admin | Time-off management |
| `/admin/customers` | Admin | Customer management |
| `/admin/settings` | Admin | Salon settings |
| `/unauthorized` | Public | Unauthorized access page |

---

## 🔗 API Documentation

**Production API Base URL**

```text
https://elegance-hair-studio-api.onrender.com/api
```

**Local API Base URL**

```text
http://localhost:5000/api
```

### API Endpoints Overview

#### 1. Health

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/health` | Public | Check API status |

#### 2. Authentication — `/auth`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Register customer |
| POST | `/auth/login` | Public | Login |
| POST | `/auth/refresh` | Session | Refresh authentication |
| POST | `/auth/logout` | Authenticated | Logout |
| GET | `/auth/me` | Authenticated | Get current user |
| PATCH | `/auth/me` | Authenticated | Update profile |
| PATCH | `/auth/change-password` | Authenticated | Change password |
| GET | `/auth/admin-test` | Admin | Test admin authorization |

#### 3. Services — `/services`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/services` | Public | Get active services |
| GET | `/services/:id` | Public | Get service details |
| GET | `/services/admin` | Admin | Get all services |
| POST | `/services` | Admin | Create service |
| PUT | `/services/:id` | Admin | Update service |
| PATCH | `/services/:id/deactivate` | Admin | Deactivate service |
| PATCH | `/services/:id/activate` | Admin | Activate service |

#### 4. Staff — `/staff`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/staff` | Public | Get active staff |
| GET | `/staff/:id` | Public | Get staff details |
| GET | `/staff/admin` | Admin | Get staff management list |
| POST | `/staff` | Admin | Create staff |
| PUT | `/staff/:id` | Admin | Update staff |
| PATCH | `/staff/:id/deactivate` | Admin | Deactivate staff |
| PUT | `/staff/:id/services` | Admin | Assign services |
| GET | `/staff/me/profile` | Staff | Get own profile |
| PATCH | `/staff/me/profile` | Staff | Update own profile |

#### 5. Users — `/users`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/users` | Admin | Get all customers |
| GET | `/users/:id` | Admin | Get customer details |
| PATCH | `/users/:id/deactivate` | Admin | Deactivate customer |
| PATCH | `/users/:id/activate` | Admin | Activate customer |

#### 6. Working Hours — `/working-hours`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/working-hours/staff/:staffId` | Admin / Staff | Get staff working hours |
| PUT | `/working-hours/staff/:staffId` | Admin | Save or update working hours |
| DELETE | `/working-hours/:id` | Admin | Delete working-hour record |

#### 7. Time Off — `/time-offs`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/time-offs/staff/:staffId` | Admin / Staff | Get staff time off |
| POST | `/time-offs/staff/:staffId` | Admin | Create time-off period |
| DELETE | `/time-offs/:id` | Admin | Delete time-off record |

#### 8. Appointments — `/appointments`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/appointments/available-slots` | Public | Get available slots |
| POST | `/appointments` | Customer | Create appointment |
| GET | `/appointments/my-appointments` | Customer | Get own appointments |
| PATCH | `/appointments/:id/cancel` | Customer | Cancel eligible appointment |
| PATCH | `/appointments/:id/reschedule` | Customer | Reschedule appointment |
| GET | `/appointments/admin` | Admin | Get all appointments |
| PATCH | `/appointments/admin/:id/status` | Admin | Update appointment status |
| GET | `/appointments/staff/my-appointments` | Staff | Get assigned appointments |
| PATCH | `/appointments/staff/:id/status` | Staff | Update permitted appointment status |

#### 9. Salon Settings — `/salon-settings`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/salon-settings` | Public | Get salon settings |
| PUT | `/salon-settings` | Admin | Update salon settings |

#### 10. Admin Dashboard — `/admin`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/admin/dashboard/stats` | Admin | Get dashboard statistics |

**Note:** The endpoint summary describes the implemented route groups. Exact request payloads, validation rules, and response structures should be checked in the corresponding backend route, controller, and validator files.

---

## 🗄️ Database Design

The application uses PostgreSQL as its relational database and Prisma ORM for database operations.

### Database Models

| Model | Description |
|---|---|
| `User` | Customer, staff, and administrator accounts |
| `Service` | Salon services, prices, durations, and availability |
| `StaffProfile` | Staff information and profile |
| `StaffService` | Staff-to-service assignments |
| `WorkingHour` | Weekly working schedules and daily breaks |
| `TimeOff` | Staff unavailable periods |
| `Appointment` | Customer reservations and appointment statuses |
| `RefreshToken` | Refresh-token session records |
| `EmailLog` | Email delivery tracking |
| `SalonSetting` | Salon configuration and information |

### Enums

**UserRole**

```text
CUSTOMER
STAFF
ADMIN
```

**AppointmentStatus**

```text
PENDING
CONFIRMED
COMPLETED
CANCELLED
NO_SHOW
```

**EmailStatus**

```text
PENDING
SENT
FAILED
```

### Database Relationships

- A user can have a staff profile.
- A staff profile can provide multiple services.
- A service can be assigned to multiple staff members.
- A customer can have multiple appointments.
- A staff member can have multiple appointments.
- A staff member can have multiple working-hour records.
- A staff member can have multiple time-off records.
- An appointment belongs to a customer, a staff member, and a service.
- Email logs track related email operations.

### Database Integrity

The database uses relational constraints and Prisma migrations to maintain consistency.

The migration history includes:

- Initial database schema.
- Working-hour break-time support.
- Appointment overlap prevention.

---

## 🔒 Authentication & Security

Security is implemented across both frontend and backend.

### Authentication

- JWT-based access-token authentication.
- Refresh-token session management.
- Refresh tokens stored as hashed records.
- HTTP-only refresh-token cookies.
- Access tokens stored in frontend memory.
- Logout and refresh-session revocation.

### Authorization

- Authentication middleware verifies user identity.
- Role-based middleware protects restricted endpoints.
- Customer operations are restricted to the authenticated customer.
- Staff operations are restricted to the relevant staff member.
- Admin operations require the `ADMIN` role.

### Additional Security

- Password hashing using bcryptjs.
- Request validation using Zod.
- Helmet security headers.
- CORS configuration.
- Secure production cookies.
- Credentialed cross-origin requests.

### Security Best Practices

- Keep secrets in environment variables.
- Never commit `.env` files.
- Use different production JWT secrets.
- Never expose database credentials.
- Never publish SMTP passwords.
- Never expose administrator credentials in the public repository.

---

## 📅 Appointment Booking Workflow

Appointment availability is calculated based on service duration and staff availability.

### Booking Validation

Before an appointment is created, the backend checks:

1. Customer account validity and active status.
2. Service existence and active status.
3. Staff availability and active status.
4. Staff assignment to the selected service.
5. Appointment date and time validity.
6. Staff working hours.
7. Daily break periods.
8. Staff time-off periods.
9. Existing appointment conflicts.

### Scheduling Rules

- Appointment slots use a 15-minute interval.
- Service duration determines the appointment end time.
- Staff working hours define available booking periods.
- One daily break period is supported.
- Time-off periods block unavailable dates and times.
- Overlapping reservations are prevented.

### Appointment Status Workflow

| Status | Description |
|---|---|
| `PENDING` | Appointment awaiting confirmation |
| `CONFIRMED` | Appointment confirmed |
| `COMPLETED` | Appointment completed |
| `CANCELLED` | Appointment cancelled |
| `NO_SHOW` | Customer did not attend |

Customers, staff, and administrators have different permissions for appointment operations.

---

## ⚡ Installation & Setup

### Prerequisites

Make sure the following are installed:

- Node.js
- npm
- PostgreSQL
- Git
- Visual Studio Code (recommended)

### 1. Clone the Repository

```bash
git clone https://github.com/SaeqaSultani/elegance-hair-studio.git

cd elegance-hair-studio
```

### 2. Create PostgreSQL Database

Create a local database:

```sql
CREATE DATABASE elegance_salon;
```

### 3. Backend Setup

Navigate to the server directory:

```bash
cd server
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside the `server` directory and configure the backend environment variables.

Generate Prisma Client:

```bash
npx prisma generate --config prisma.config.ts
```

Apply database migrations:

```bash
npx prisma migrate deploy --config prisma.config.ts
```

Start the backend development server:

```bash
npm run dev
```

Backend URL:

```text
http://localhost:5000
```

### 4. Frontend Setup

Open another terminal from the repository root:

```bash
cd client
```

Install dependencies:

```bash
npm install
```

Create a `.env` file:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

### 5. Verify Installation

Check the backend health endpoint:

```text
http://localhost:5000/api/health
```

The frontend should now communicate with the local backend.

---

## 🌿 Environment Variables

### Backend Environment Variables

Create `server/.env`:

```env
NODE_ENV=development
PORT=5000

DATABASE_URL="postgresql://USERNAME:PASSWORD@localhost:5432/elegance_salon"

JWT_SECRET="your_strong_access_token_secret"
JWT_REFRESH_SECRET="your_different_refresh_token_secret"

CLIENT_URL="http://localhost:5173"

SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-gmail-app-password"
SMTP_FROM="your-email@gmail.com"
```

| Variable | Description |
|---|---|
| `NODE_ENV` | Application environment |
| `PORT` | Backend server port |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Access-token signing secret |
| `JWT_REFRESH_SECRET` | Refresh-token secret |
| `CLIENT_URL` | Allowed frontend origin |
| `SMTP_HOST` | SMTP server hostname |
| `SMTP_PORT` | SMTP server port |
| `SMTP_USER` | SMTP account username |
| `SMTP_PASS` | SMTP application password |
| `SMTP_FROM` | Sender email address |

### Frontend Environment Variables

Create `client/.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

For production:

```env
VITE_API_BASE_URL=https://elegance-hair-studio-api.onrender.com/api
```

> **Important:** Variables prefixed with `VITE_` are exposed to the browser. Never store private credentials or secrets in frontend environment variables.

---

## 📜 Available Scripts

### Frontend Scripts

Run inside `client/`:

| Command | Description |
|---|---|
| `npm run dev` | Start Vite development server |
| `npm run build` | Build the frontend for production |
| `npm run lint` | Run lint checks |
| `npm run preview` | Preview production build |

### Backend Scripts

Run inside `server/`:

| Command | Description |
|---|---|
| `npm run dev` | Start development server with automatic reload |
| `npm run build` | Compile TypeScript |
| `npm start` | Start production server |

---

## 🧬 Database Migrations

Prisma Migrate manages database schema changes.

### Apply Existing Migrations

```bash
npx prisma migrate deploy --config prisma.config.ts
```

### Create a New Migration

During development, after updating `schema.prisma`:

```bash
npx prisma migrate dev --config prisma.config.ts --name migration_name
```

### Generate Prisma Client

```bash
npx prisma generate --config prisma.config.ts
```

### Production Migration

The Render build process runs:

```bash
npm install --include=dev && npx prisma generate --config prisma.config.ts && npx prisma migrate deploy --config prisma.config.ts && npm run build
```

This installs dependencies, generates Prisma Client, applies pending production migrations, and builds the backend.

**Important:** Use `prisma migrate dev` for development and `prisma migrate deploy` for production.

---

## ☁️ Deployment Configuration

### Frontend Deployment — Vercel

| Setting | Configuration |
|---|---|
| Repository | `SaeqaSultani/elegance-hair-studio` |
| Root Directory | `client` |
| Framework | Vite |
| Build Command | `npm run build` |
| Output Directory | `dist` |

Frontend environment variable:

```env
VITE_API_BASE_URL=https://elegance-hair-studio-api.onrender.com/api
```

### Backend Deployment — Render

| Setting | Configuration |
|---|---|
| Service Name | `elegance-hair-studio-api` |
| Repository | `SaeqaSultani/elegance-hair-studio` |
| Root Directory | `server` |
| Runtime | Node.js |
| Start Command | `npm start` |

Build Command:

```bash
npm install --include=dev && npx prisma generate --config prisma.config.ts && npx prisma migrate deploy --config prisma.config.ts && npm run build
```

Configure the backend environment variables in the Render dashboard.

For production:

```env
NODE_ENV=production
CLIENT_URL=https://elegance-hair-studio-nine.vercel.app
```

Render provides the runtime `PORT` automatically.

### Deployment Notes

- Frontend and backend are deployed independently.
- The frontend API URL must point to the production backend.
- The backend CORS origin must match the deployed frontend domain.
- Production migrations are applied during the backend build.
- Local and production databases remain separate.

---

## ⚠️ Error Handling

The API returns structured JSON responses.

### Success Response

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {}
}
```

### Error Response

```json
{
  "success": false,
  "message": "An error occurred"
}
```

### HTTP Status Codes

| Status | Meaning |
|---|---|
| `200` | Successful request |
| `201` | Resource created |
| `400` | Invalid request |
| `401` | Authentication required |
| `403` | Insufficient permissions |
| `404` | Resource not found |
| `409` | Resource or booking conflict |
| `500` | Internal server error |

---

## 🚀 Future Improvements

Potential future enhancements include:

- Automated frontend and backend testing.
- API documentation using Swagger / OpenAPI.
- Appointment reminder notifications.
- Enhanced dashboard analytics.
- Improved application monitoring and logging.
- Additional accessibility improvements.
- Performance optimization.
- Production database backup and recovery strategy.

---

## 👩‍💻 Author

**Saeqa Sultani**

- GitHub: [@SaeqaSultani](https://github.com/SaeqaSultani)
- LinkedIn: [Saeqa Sultani](https://www.linkedin.com/in/saeqa-sultani/)

---

## 🤝 Contributing

Contributions, bug reports, and feature requests are welcome.

1. Fork the repository.
2. Create a new feature branch:

   ```bash
   git checkout -b feature/your-feature-name
   ```

3. Commit your changes:

   ```bash
   git commit -m "feat: add your feature"
   ```

4. Push your branch:

   ```bash
   git push origin feature/your-feature-name
   ```

5. Open a Pull Request.

Please ensure that no private credentials, environment files, or sensitive data are included in commits.

---

## ⭐ Show Your Support

If you like this project, consider giving it a ⭐ on GitHub.

Your feedback, suggestions, and contributions are always appreciated.

---

<p align="center">
  <strong>Elegance Hair Studio</strong><br>
  Beauty, Comfort & Effortless Booking.
</p>
