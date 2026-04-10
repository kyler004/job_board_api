# Job Board API

A fully functional backend for a job board application, built with Django and Django Rest Framework.

## Features
- **Companies API**: CRUD for company profiles.
- **Jobs API**: CRUD for job postings with advanced filtering.
- **Filtering**: Filter jobs by type, location, and company.
- **Search**: Search across job titles, descriptions, and requirements.
- **Environment Driven**: Configuration via `.env`.
- **Postgres Ready**: Supports full-text search (when used with PostgreSQL).

## Getting Started

### 1. Requirements
Ensure you have the dependencies installed:
```bash
pip install -r requirements.txt
```

### 2. Environment Setup
Copy the example environment file and update your variables:
```bash
cp .env.example .env
```
Key variables:
- `SECRET_KEY`: Your Django secret key.
- `DATABASE_URL`: Defaults to `sqlite:///db.sqlite3`. Change to a `postgres://` URL for production features.

### 3. Database
Run migrations to set up the schema:
```bash
python manage.py migrate
```

### 4. Run the Server
```bash
python manage.py runserver
```

## API Endpoints

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/companies/` | GET, POST | List or create companies. |
| `/api/companies/{id}/` | GET, PUT, DELETE | Retrieve, update, or delete a company. |
| `/api/companies/{id}/jobs/` | GET | List active jobs for a company. |
| `/api/jobs/` | GET, POST | List (active only by default) or create jobs. |
| `/api/jobs/{id}/` | GET, PUT, DELETE | Retrieve, update, or delete a job. |

### Querying Jobs
- **Filter by Type**: `/api/jobs/?job_type=full_time`
- **Search**: `/api/jobs/?search=python`
- **Order by Salary**: `/api/jobs/?ordering=-salary_max`
