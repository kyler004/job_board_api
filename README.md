# Job Board API

A fully functional, production-ready backend for a job board application, built with Django 6.0 and Django Rest Framework (DRF). The system features Role-Based Access Control (RBAC), JWT authentication, and advanced search/filtering capabilities.

## 🚀 Features
- **Role-Based Auth**: Distinct `Employer` and `Job Seeker` roles.
- **Job Management**: Complete CRUD for job postings and companies.
- **Interactions**: Job Seekers can apply to jobs with custom cover letters.
- **RBAC & Security**: Strict permission layers (e.g., only Employers can post jobs).
- **Advanced Discovery**:
    - **Full-Text Search**: Search across titles and descriptions (Postgres optimized).
    - **Advanced Filtering**: Range filters for salary and recency lookups.
- **CORS Configuration**: Ready for consumption by a React/Frontend application.
- **Quality Assured**: Comprehensive test suite covering all core business logic.

---

## 🛠️ File Structure

The project is organized into two primary applications:

```text
├── job_board_api/      # Project configuration
│   ├── settings.py     # JWT, CORS, RBAC, and App settings
│   └── urls.py         # Root routing
├── jobs/               # Core Job Board logic
│   ├── models.py       # Company, Job, and Application models
│   ├── views.py        # RBAC-controlled ViewSets
│   ├── serializers.py  # Data transformation & validation
│   ├── permissions.py  # IsEmployer, IsOwner, IsJobSeeker checks
│   ├── filters.py      # Custom salary range/recency logic
│   └── tests.py        # 100% pass API tests
└── users/              # Identity management
    ├── models.py       # Custom User with Roles
    └── serializers.py  # Role-aware registration & profile
```

---

## 📊 Database Schema

### Users (Custom)
- `username`, `email`, `role` (`employer` | `job_seeker`)

### Company
- `owner` (ForeignKey to User)
- `name`, `description`, `location`, `logo`, `website`

### Job
- `employer` (ForeignKey to User)
- `company` (ForeignKey to Company)
- `title`, `description`, `requirements`, `salary_min`, `salary_max`, `job_type`, `is_active`
- `search_vector` (Postgres Search Field)

### Application
- `job` (ForeignKey to Job)
- `applicant` (ForeignKey to User)
- `cover_letter`, `status` (`pending`, `reviewed`, `accepted`, `rejected`)

---

## 📡 API Endpoints

### Authentication & Identity
| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/auth/registration/` | POST | Sign up (Include `"role": "employer"` or `"job_seeker"`) |
| `/api/auth/login/` | POST | Login and receive JWT access/refresh tokens |
| `/api/auth/token/refresh/` | POST | Get a new access token |
| `/api/auth/user/` | GET | Retrieve user profile and role |

### Companies & Jobs
| Endpoint | Method | Description | Role Required |
| :--- | :--- | :--- | :--- |
| `/api/companies/` | GET, POST | List or Create a company | POST: Employer only |
| `/api/jobs/` | GET, POST | List or Create job postings | POST: Employer only |
| `/api/jobs/{id}/` | PATCH, DELETE | Edit or Remove job | Owner only |

### Interactions
| Endpoint | Method | Description | Role Required |
| :--- | :--- | :--- | :--- |
| `/api/applications/` | POST | Apply to a job | Job Seeker only |
| `/api/applications/` | GET | List applications | Seekers (own) / Employers (for their jobs) |
| `/api/applications/{id}/` | PATCH | Update status (accept/reject) | Employer only |

---

## 🔍 Advanced Querying

- **Salary Range**: `/api/jobs/?min_salary=80000&max_salary=120000`
- **Recency**: `/api/jobs/?posted_recently=7` (Posted in last week)
- **Search**: `/api/jobs/?search=Django`
- **Filtering**: `/api/jobs/?job_type=full_time&location=Remote`

---

## 🧪 Testing

Run the automated test suite to verify the backend:
```bash
python manage.py test
```

## ⚙️ Project Setup

1. **Install Env**: `cp .env.example .env`
2. **Setup Venv**: `python -m venv venv && source venv/bin/activate`
3. **Install Deps**: `pip install -r requirements.txt`
4. **Migrate**: `python manage.py migrate`
5. **Run**: `python manage.py runserver`
