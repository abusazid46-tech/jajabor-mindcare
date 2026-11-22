# Technical Architecture & System Design
## Jajabor MindCare Intelligence
### AI-Powered Mental Health Early Identification & Service Planning Platform
**NESFIC 2026 | Stream 1 | Challenge ID: NESFIC-D-29**  
**Developed by Jajabor AI, Guwahati, Assam for National Health Mission, Assam**

---

## 1. Executive Architectural Overview

Jajabor MindCare Intelligence is designed as an **AI-assisted administrative decision-support platform** for the National Health Mission (NHM), Assam, and the Health & Family Welfare Department, Government of Assam.

The architecture emphasizes:
1. **Public Health Grounding**: Focuses on resource optimization, outreach planning, and early pattern alerts without performing autonomous clinical diagnosis.
2. **Privacy by Design**: Fully aligned with the principles of India's **Digital Personal Data Protection Act (DPDPA), 2023**, utilizing cryptographic pseudonyms, strict data minimisation, and role-based access control.
3. **Decoupled Modern Stack**: High-performance FastAPI Python backend, PostgreSQL/SQLite database with SQLAlchemy ORM, Scikit-learn & statistical analytics, and a responsive React TypeScript frontend.

```mermaid
flowchart TD
    subgraph DataIngestion ["Data Ingestion & Integration Layer"]
        TM["Tele-MANAS / DMHP CSV Batch Export"]
        Mapper["Schema Mapper & Normalizer"]
        Val["Data Validator & Duplicate Detector"]
        TM --> Mapper --> Val
    end

    subgraph CoreBackend ["FastAPI Core Backend Layer"]
        Auth["JWT & RBAC Security Engine"]
        Audit["DPDPA Audit Trail Logger"]
        DB[(Database: SQLite / PostgreSQL)]
        Val --> DB
        Auth --> DB
        Audit --> DB
    end

    subgraph AIEngine ["AI/ML Analytics & Decision Engine"]
        ZScore["Z-Score Moving Average Anomaly Detector"]
        IForest["Multivariate Isolation Forest"]
        Forecaster["Time-Series Trend Forecaster"]
        RecEngine["Rule-Based Resource Planning Engine"]
        DB --> ZScore
        DB --> IForest
        DB --> Forecaster
        DB --> RecEngine
    end

    subgraph Presentation ["Frontend Interface Layer (React + Vite + Tailwind)"]
        Dash["Mental Health Intelligence Dashboard"]
        Geo["Assam District Intelligence Map"]
        Alerts["Explainable Pattern Alerts"]
        Outreach["Outreach Camp & Staffing Planner"]
        Referral["Pseudonymous Referral Management"]
        Assistant["Data-Grounded AI Copilot"]
        Reports["PDF / Excel / CSV Export Engine"]
    end

    ZScore --> Alerts
    IForest --> Alerts
    RecEngine --> Outreach
    DB --> Dash
    DB --> Geo
    DB --> Referral
    DB --> Assistant
    DB --> Reports
```

---

## 2. Database Entity-Relationship Model

```mermaid
erDiagram
    USERS {
        int id PK
        string email UK
        string full_name
        string hashed_password
        string role
        string district
        boolean is_active
        datetime created_at
    }

    PROGRAMME_RECORDS {
        int id PK
        string record_code UK
        string district
        string block
        date record_date
        string service_category
        int call_duration_seconds
        boolean repeat_caller
        string age_group
        string gender
        boolean referral_needed
        string urgency_level
        boolean is_synthetic
    }

    AGGREGATED_MONTHLY_METRICS {
        int id PK
        string district
        string block
        int year
        int month
        string month_str
        int service_requests_count
        int counselling_sessions_held
        int referrals_initiated
        int referrals_completed
        int followups_scheduled
        int followups_completed
        int active_counsellors
        int outreach_camps_held
        int camp_participants_reached
    }

    COUNSELLING_CAPACITIES {
        int id PK
        string district
        string block
        string facility_name
        string facility_type
        int sanctioned_counsellors
        int active_counsellors
        int monthly_client_capacity
        int current_active_caseload
        float utilization_rate
        string status
        date last_audit_date
    }

    OUTREACH_CAMPS {
        int id PK
        string camp_code UK
        string title
        string district
        string block
        string target_village_area
        date scheduled_date
        string target_audience
        string focus_topic
        string status
        int assigned_counsellors_count
        int expected_beneficiaries
        boolean proposed_by_ai
        string approval_status
    }

    REFERRAL_RECORDS {
        int id PK
        string referral_code UK
        string pseudonym_id
        string district
        string block
        string originating_service
        string destination_facility
        string service_category
        date referral_date
        string assigned_professional
        string referral_status
        date follow_up_due_date
        string follow_up_status
        text follow_up_notes
        text professional_review_notes
        boolean consent_recorded
    }

    PATTERN_ALERTS {
        int id PK
        string alert_code UK
        string district
        string block
        date period_start
        date period_end
        string metric_name
        float observed_value
        float baseline_value
        float magnitude_of_change
        float anomaly_score
        string severity
        string model_used
        text explanation
        text suggested_action
        string review_status
    }

    PLANNING_RECOMMENDATIONS {
        int id PK
        string recommendation_code UK
        string district
        string block
        string recommendation_type
        string title
        text evidence
        string data_period_analyzed
        text resource_gap_identified
        text suggested_intervention
        text expected_operational_benefit
        text limitations_and_uncertainty
        string priority
        string approval_status
    }

    AUDIT_LOGS {
        int id PK
        datetime timestamp
        int user_id
        string user_email
        string user_role
        string action
        string resource_type
        string resource_id
        string ip_address
        text details
    }

    USERS ||--o{ AUDIT_LOGS : generates
    PLANNING_RECOMMENDATIONS ||--o{ OUTREACH_CAMPS : stages
```

---

## 3. Mathematical & Algorithmic Formulations

### 3.1 Z-Score Moving Window Anomaly Detection

For a longitudinal monthly series of service requests $X = \{x_1, x_2, \dots, x_t\}$ in a given block, the baseline mean $\mu_{t-1}$ and sample standard deviation $\sigma_{t-1}$ are evaluated over a moving window of $k$ historical periods ($k \ge 3$):

$$\mu = \frac{1}{k} \sum_{i=t-k}^{t-1} x_i, \quad \sigma = \sqrt{\frac{1}{k-1} \sum_{i=t-k}^{t-1} (x_i - \mu)^2}$$

The current period observation $x_t$ produces a standard score:

$$Z = \frac{x_t - \mu}{\sigma}$$

An administrative alert is triggered if:

$$|Z| \ge Z_{\text{threshold}} \quad (\text{default } 1.85\sigma)$$

The magnitude of percentage deviation is recorded as:

$$\Delta\% = \frac{x_t - \mu}{\mu} \times 100\%$$

### 3.2 Multivariate Isolation Forest

To detect multidimensional public health strain, feature vectors $\mathbf{x} = [x_{\text{requests}}, x_{\text{counsellors}}, x_{\text{utilization}}, x_{\text{followup\_rate}}]$ are mapped across an ensemble of 100 isolation trees $h_j(\mathbf{x})$. 

The anomaly score $s(\mathbf{x}, n)$ is computed as:

$$s(\mathbf{x}, n) = 2^{-\frac{\mathbb{E}(h(\mathbf{x}))}{c(n)}}$$

Where:
- $\mathbb{E}(h(\mathbf{x}))$ is the average path length across all isolation trees.
- $c(n) = 2 \ln(n - 1) + 0.5772156649 - \frac{2(n - 1)}{n}$ is the average path length of unsuccessful searches in a Binary Search Tree (BST).

When $s \to 1$, the block exhibits an anomalous operational profile (e.g., severe demand spikes coincident with dropping follow-up rates).

### 3.3 Rule-Based Decision Heuristics

1. **Outreach Mobilisation Rule**:
   $$\text{If } (\text{Utilization}_{\text{block}} > 85\%) \lor \left(\Delta\%_{\text{requests}} > +25\% \land \text{Utilization}_{\text{block}} > 75\%\right)$$
   $\to$ Propose community psychoeducation camp to alleviate tertiary hospital walk-in triage strain.

2. **Follow-Up Contact Preservation Rule**:
   $$\text{If } (\text{FollowUpRate}_{\text{block}} < 70\%) \land (\text{Scheduled}_{\text{block}} \ge 5)$$
   $\to$ Propose grassroots ASHA / CHO telephonic reminder intervention.

---

## 4. Role-Based Access Control (RBAC) Matrix

| User Role | Dashboard Scope | Alert Actions | Outreach Camps | Referral Coordination | Ingestion & Models | Audit Trail |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **State Administrator** | Statewide (All Districts) | View & Review | Approve / Modify | View Pseudonymous Summary | View & Run | Full Read Access |
| **District Programme Manager** | Assigned District Only | View & Review | Create & Approve | Assign & Monitor Follow-up | View Trends | District Events |
| **Healthcare Professional / Counsellor** | Facility & Assigned Referrals | Acknowledge | View Schedules | Full Intake, Follow-up & Review Notes | View Guidelines | Personal Logs |
| **Data Analyst** | Statewide Aggregates | Model Monitoring | View Proposed | De-identified Trends Only | Full CSV Import & Validation | Ingestion Logs |
| **System Administrator** | System Health & Config | System Events | System Configuration | Audit Scrutiny | Schema Settings | Full Read & Export |

Server-side enforcement is strictly executed through FastAPI dependencies (`require_roles` and `verify_district_access`).

