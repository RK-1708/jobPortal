# Job Portal Management System (Backend API)

## 1. Introduction
The **Job Portal Management System** is a backend-only RESTful API built with Node.js, Express.js, and MongoDB (Mongoose). It provides a structured platform for **Job Seekers** to browse and apply for jobs, **Employers** to post and manage job openings and review applicants, and **Admins** to oversee users, job listings, and applications.

---

## 2. Project Objectives
- Design a clean, modular MVC-style backend architecture using Express.js and CommonJS.
- Model relational data in MongoDB using Mongoose references (`User`, `Job`, `Application`).
- Implement secure authentication using `bcryptjs` password hashing and JWT stored in HTTP-only cookies.
- Enforce role-based access control (`JOB_SEEKER`, `EMPLOYER`, `ADMIN`) and resource ownership checks.
- Provide search, filtering, input validation, and centralized error handling suitable for API testing via Postman.

---

## 3. Features
- **Authentication & Profile Management:** Register (Job Seeker / Employer), Login, Logout, View Profile (`/me`), and Update Profile (skills, education, experience, phone).
- **Job Management:** Employers can create, view, update, and delete their own job postings. Public users and Job Seekers can browse active jobs with keyword search and location/employment-type filters.
- **Application Workflow:** Job Seekers can apply for active jobs (with duplicate application prevention) and track application status (`Applied`, `Reviewed`, `Accepted`, `Rejected`). Employers can view applicants for their jobs and update application statuses.
- **Admin Moderation:** Admins (created via a dedicated CLI script) can view all users, jobs, and applications, and delete users or jobs.

---

## 4. Technology Stack
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB
- **ODM:** Mongoose
- **Authentication:** JSON Web Token (`jsonwebtoken`) + HTTP-only cookies (`cookie-parser`)
- **Password Hashing:** `bcryptjs`
- **Configuration:** `dotenv`
- **Dev Tooling:** `nodemon`
- **API Testing:** Postman

---

## 5. Folder Structure
```text
job-portal/
├── config/
│   └── db.js
├── controllers/
│   ├── authController.js
│   ├── jobController.js
│   ├── applicationController.js
│   └── adminController.js
├── middleware/
│   ├── authMiddleware.js
│   └── errorMiddleware.js
├── models/
│   ├── User.js
│   ├── Job.js
│   └── Application.js
├── routes/
│   ├── authRoutes.js
│   ├── jobRoutes.js
│   ├── applicationRoutes.js
│   └── adminRoutes.js
├── scripts/
│   ├── createAdmin.js
│   └── seed.js
├── postman_collection.json
├── .env
├── .env.example
├── .gitignore
├── package.json
├── server.js
└── README.md
```

---

## 6. Database Models

### User (`models/User.js`)
- `name` (String, required)
- `email` (String, required, unique, lowercase)
- `password` (String, required, hashed with `bcryptjs`, excluded from responses)
- `role` (`JOB_SEEKER` | `EMPLOYER` | `ADMIN`, default: `JOB_SEEKER`)
- `phone` (String)
- `skills` (Array of Strings)
- `education` (Array of embedded objects: `degree`, `institution`, `fieldOfStudy`, `startYear`, `endYear`)
- `experience` (Array of embedded objects: `title`, `company`, `duration`, `description`)
- `createdAt` (Date)

### Job (`models/Job.js`)
- `employerId` (ObjectId ref `User`, required)
- `title`, `company`, `description`, `location` (Strings, required)
- `employmentType` (`Full-time` | `Part-time` | `Internship` | `Contract` | `Remote`, required)
- `salary` (String)
- `requiredSkills` (Array of Strings)
- `experienceRequirement` (String)
- `applicationDeadline` (Date)
- `jobStatus` (`ACTIVE` | `INACTIVE`, default: `ACTIVE`)
- `createdAt` (Date)

### Application (`models/Application.js`)
- `jobId` (ObjectId ref `Job`, required)
- `applicantId` (ObjectId ref `User`, required)
- `applicationStatus` (`Applied` | `Reviewed` | `Accepted` | `Rejected`, default: `Applied`)
- `appliedAt` (Date)
- Compound unique index on `(jobId, applicantId)` to prevent duplicate applications.

---

## 7. User Roles
1. **`JOB_SEEKER`**: Can register, manage own profile, search/view active jobs, apply to jobs, and view own applications.
2. **`EMPLOYER`**: Can register, manage own profile, create/edit/delete own jobs, view applications for own jobs, and update application status.
3. **`ADMIN`**: Created only via script. Can view all users, jobs, and applications, and delete users or jobs.

---

## 8. API Endpoints

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| POST | `/api/auth/register` | Public | Register a Job Seeker or Employer |
| POST | `/api/auth/login` | Public | Login and receive HTTP-only JWT cookie |
| POST | `/api/auth/logout` | Public | Clear authentication cookie |
| GET | `/api/auth/me` | Private | Get logged-in user profile |
| PUT | `/api/auth/profile` | Private | Update logged-in user profile |

### Jobs (`/api/jobs`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| GET | `/api/jobs` | Public | List active jobs (`?keyword=`, `?location=`, `?employmentType=`) |
| GET | `/api/jobs/my` | Employer | List jobs created by logged-in employer |
| GET | `/api/jobs/:id` | Public | Get single active job details |
| POST | `/api/jobs` | Employer | Create a new job posting |
| PUT | `/api/jobs/:id` | Employer (Owner) | Update own job posting |
| DELETE | `/api/jobs/:id` | Employer (Owner) | Delete own job posting |

### Applications (`/api/applications` & `/api/jobs/:id/apply`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| POST | `/api/jobs/:id/apply` | Job Seeker | Apply for a job |
| GET | `/api/applications/my` | Job Seeker | View own submitted applications |
| GET | `/api/applications/employer` | Employer | View applications received for own jobs |
| PUT | `/api/applications/:id/status` | Employer (Owner) | Update application status |

### Admin (`/api/admin`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| GET | `/api/admin/users` | Admin | View all registered users |
| GET | `/api/admin/users/:id` | Admin | View single user details |
| DELETE | `/api/admin/users/:id` | Admin | Delete a user |
| GET | `/api/admin/jobs` | Admin | View all jobs (active & inactive) |
| GET | `/api/admin/jobs/:id` | Admin | View single job details |
| DELETE | `/api/admin/jobs/:id` | Admin | Delete a job posting |
| GET | `/api/admin/applications` | Admin | View all applications |

---

## 9. Installation & Configuration

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and fill in your values:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/job_portal
   JWT_SECRET=your_secret_key
   NODE_ENV=development
   ```

---

## 10. Running the Project

- **Development mode (with nodemon):**
  ```bash
  npm run dev
  ```
- **Production mode:**
  ```bash
  npm start
  ```

---

## 11. Creating the Admin Account & Sample Data

- **Create Admin Account** (public admin registration is disabled):
  ```bash
  node scripts/createAdmin.js --email=admin@example.com --password=YourSecurePassword --name="System Admin"
  ```
  *(You can also set `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `ADMIN_NAME` as environment variables and run `npm run create-admin`.)*

- **Seed Sample Data (Optional):**
  ```bash
  npm run seed
  ```
  This creates sample Job Seekers, Employers, Jobs, and Applications for demonstration.

---

## 12. Testing APIs with Postman

1. Open Postman and click **Import**, then select `postman_collection.json`.
2. Ensure the `baseUrl` collection variable is set to `http://localhost:5000` (or your configured `PORT`).
3. **Cookie Handling in Postman:**
   - When you send **Login** or **Register**, the server responds with a `Set-Cookie: token=...; HttpOnly` header.
   - Postman's built-in **Cookie Jar** automatically captures this cookie for `localhost` and attaches it to all subsequent requests in the collection.
   - To switch roles (e.g., from Job Seeker to Employer or Admin), simply run the corresponding **Login** request (or **Logout** first).
   - You can inspect or clear stored cookies anytime via the **Cookies** link below the Send button in Postman.
4. Copy returned `_id` values into the collection variables (`jobId`, `applicationId`, `userId`) to test single-resource endpoints.
