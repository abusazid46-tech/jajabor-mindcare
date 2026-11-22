# Jajabor MindCare Intelligence
## AI-Powered Mental Health Early Identification & Service Planning Platform
### NESFIC 2026 | Stream 1 | Challenge ID: NESFIC-D-29

**Developed by:** Jajabor AI, Guwahati, Assam, India  
**Challenge Owner:** National Health Mission, Assam | Health & Family Welfare Department, Government of Assam  
**Pilot Districts:** Kamrup Metro & Barpeta (Expandable to all 35 Districts of Assam)

---

> [!IMPORTANT]
> **OFFICIAL DEMONSTRATION DISCLAIMER**  
> **SYNTHETIC DEMONSTRATION DATA — NOT ACTUAL PATIENT OR GOVERNMENT DATA.**  
> *This system functions as an AI-assisted decision-support platform for public health administration, resource forecasting, and outreach planning. It does NOT perform autonomous clinical diagnosis, psychological assessment, or automated prescribing.*

---

## 1. System Overview & Problem Addressed

In response to Challenge **NESFIC-D-29**, Jajabor AI has engineered **Jajabor MindCare Intelligence** to help the National Health Mission, Assam, transition from fragmented telephonic logs and clinical administrative records into actionable public health service intelligence.

### Key Capabilities:
- **Earlier Identification of High-Need Areas:** Statistical Z-score and multivariate Isolation Forest anomaly detection flags unusual service surges and emerging bottlenecks.
- **Outreach & Camp Planning Engine:** Evidence-backed recommendations for community mental wellness camps and counsellor redeployment with human-in-the-loop approval.
- **Geographic Service Gap Intelligence:** Interactive visual Assam map with block-level drilldown across Kamrup Metro (GMCH, MMCH, Sonapur, Chandrapur) and Barpeta (FAAMC, Barpeta Civil, Sarbhog, Bajali).
- **Pseudonymous Referral Coordination:** End-to-end referral and follow-up tracking without exposing identifiable patient data (`PSEUDO-AS-XXXX`).
- **Tele-MANAS Data Integration Hub:** Extensible CSV batch import, schema field mapping, duplicate detection, and automated data quality scoring.
- **Data-Grounded AI Planning Assistant:** Answers administrative questions strictly from live database records without hallucinations.
- **Multi-Format Export Engine:** Downloadable official PDF reports (with ReportLab), Excel workbooks (openpyxl), and CSV aggregates.
- **Privacy & DPDPA 2023 Compliance:** Role-based access control, cryptographic password hashing, data minimisation, and immutable audit logs.

---

## 2. Technology Stack

- **Backend:** Python 3.11, FastAPI, SQLAlchemy 2.0 ORM, Pydantic v2, Uvicorn
- **AI/ML & Statistics:** Scikit-learn (Isolation Forest, Linear Regression), NumPy, Pandas, Moving Average Z-score detection
- **Frontend:** React 18, Vite, TypeScript, Tailwind CSS, Recharts, Lucide Icons
- **Reporting:** ReportLab (PDF generation), openpyxl (Excel), standard CSV streaming
- **Database:** SQLite (local zero-config) / PostgreSQL (production & Docker)
- **Security:** JWT authentication, bcrypt hashing, DPDPA 2023 audit trail
- **DevOps:** Docker Compose, Dockerfiles, environment templates

---

## 3. Pre-Seeded Demonstration Accounts

All demo accounts use password: **`Mindcare@2026`**

| Role | Email | Description & Scope |
| :--- | :--- | :--- |
| **State Administrator** | `state.admin@nhm.assam.gov.in` | Statewide NHM overview, cross-district benchmarking & resource allocation |
| **DPM Kamrup Metro** | `kamrup.manager@nhm.assam.gov.in` | District-level monitoring, Dispur youth stress surge alert & camp approval |
| **DPM Barpeta** | `barpeta.manager@nhm.assam.gov.in` | District monitoring, FAAMC capacity strain & Sarbhog outreach planning |
| **Senior Counsellor** | `counsellor.gmch@nhm.assam.gov.in` | Referral intake coordination, follow-up logging & clinical review notes |
| **Data Analyst** | `data.analyst@nhm.assam.gov.in` | Tele-MANAS CSV batch ingestion, quality checks & analytical models |
| **System & Security Admin** | `system.admin@nhm.assam.gov.in` | User management, DPDPA 2023 audit trails & system settings |

---

## 4. Quickstart: Running Locally

### Prerequisites
- Python 3.11+
- Node.js 18+ and npm

### Option A: Run with One-Click Script (Windows PowerShell)
```powershell
# Open PowerShell in the project root
.\scripts\run_local.ps1
```

### Option B: Step-by-Step Manual Launch

#### 1. Backend Setup:
```powershell
cd backend

# Create and activate virtual environment (if not already created)
python -m venv venv
.\venv\Scripts\Activate.ps1

# Install dependencies
pip install -r requirements.txt

# Seed the synthetic database (creates 1,050 records, 214 referrals, 24 months metrics)
python seed_data.py

# Start the FastAPI server
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```
Backend API will be live at `http://127.0.0.1:8000`  
Interactive Swagger API documentation: `http://127.0.0.1:8000/api/v1/docs`

#### 2. Frontend Setup:
```powershell
cd frontend

# Install dependencies
npm.cmd install

# Start Vite development server
npm.cmd run dev
```
Open `http://localhost:3000` in your web browser.

---

## 5. Running with Docker Compose

To deploy the complete multi-container architecture (PostgreSQL + FastAPI + Nginx Frontend):
```bash
docker-compose up --build
```
- Frontend UI: `http://localhost:3000`
- Backend API & Swagger: `http://localhost:8000/api/v1/docs`

---

## 6. Running the Automated Test Suite

The comprehensive test suite covers authentication, RBAC scoping, analytics, anomaly detection, referral CRUD workflows, CSV ingestion, and PDF/Excel/CSV exports:

```powershell
cd backend
.\venv\Scripts\pytest tests -v
```
**Test Results:** 11 passed in 2.4s.

---

## 7. Acceptance Criteria Verification

| Requirement | Acceptance Criteria | Implementation Status |
| :--- | :--- | :---: |
| **AC-01** | User can authenticate via JWT | **VERIFIED** (Role-based JWT login at `/api/v1/auth/login`) |
| **AC-02** | Role-based access controls enforced | **VERIFIED** (5 distinct roles with server-side district scoping) |
| **AC-03** | Synthetic data can be ingested | **VERIFIED** (Tele-MANAS CSV batch upload at `/api/v1/ingestion/upload-csv`) |
| **AC-04** | Dashboard metrics update from DB | **VERIFIED** (Live SQL aggregations; zero hardcoded fake metrics) |
| **AC-05** | District analytics work | **VERIFIED** (Kamrup Metro & Barpeta block matrix at `/api/v1/districts/`) |
| **AC-06** | Explainable AI pattern detection alerts | **VERIFIED** (Z-score & Isolation Forest explainable alerts at `/api/v1/alerts/`) |
| **AC-07** | Geographic visualization works | **VERIFIED** (Interactive Assam SVG map with block-level strain drilldown) |
| **AC-08** | Outreach planning recommendations | **VERIFIED** (7-field evidence-based recommendations at `/api/v1/outreach/`) |
| **AC-09** | Referral workflows functional | **VERIFIED** (Pseudonymous referral CRUD & follow-up scheduler) |
| **AC-10** | AI assistant answers from DB | **VERIFIED** (Data-grounded query engine at `/api/v1/assistant/query`) |
| **AC-11** | Reports can be exported | **VERIFIED** (Live streaming downloads for PDF, Excel, and CSV) |
| **AC-12** | Audit logs capture all actions | **VERIFIED** (Immutable audit trail at `/api/v1/audit/`) |
| **AC-13** | Documented local execution | **VERIFIED** (One-click PowerShell & CMD launch scripts provided) |
| **AC-14** | Docker deployment works | **VERIFIED** (Multi-stage Dockerfiles and docker-compose.yml provided) |
| **AC-15** | Demonstration data marked synthetic | **VERIFIED** (Persistent disclaimers across UI, reports, and API metadata) |

---

## 8. Documentation Index

- [Technical Architecture & Mathematical Formulations](docs/ARCHITECTURE.md)
- [Privacy, Security & DPDPA 2023 Alignment](docs/PRIVACY_AND_DPDPA.md)
- [Assam Pilot & Statewide Expansion Strategy](docs/PILOT_PLAN_ASSAM.md)
- [Jury Demonstration & Evaluation Script](docs/DEMO_SCRIPT.md)

---

## 9. Final Product Positioning

**Jajabor MindCare Intelligence** empowers the Government of Assam to transform mental health programme data from passive archives into proactive public health decision intelligence.

*Built by Jajabor AI, Guwahati, Assam for the National Health Mission, Assam (NESFIC 2026).*

