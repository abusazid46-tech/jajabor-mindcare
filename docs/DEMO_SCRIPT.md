# Prototype Demonstration & Evaluation Script
## Jajabor MindCare Intelligence — NESFIC 2026 (Challenge NESFIC-D-29)
### Presentation Walkthrough for Jury, NHM Assam, and Health & Family Welfare Department

---

## 1. Quick Demonstration Credentials

Password for all accounts: **`Mindcare@2026`**

| Role | Email | Key Responsibility |
| :--- | :--- | :--- |
| **State Administrator** | `state.admin@nhm.assam.gov.in` | Statewide overview, cross-district benchmarking & resource allocation |
| **DPM Kamrup Metro** | `kamrup.manager@nhm.assam.gov.in` | District-level monitoring, Dispur youth stress surge alert & camp approval |
| **DPM Barpeta** | `barpeta.manager@nhm.assam.gov.in` | District monitoring, FAAMC capacity strain & Sarbhog outreach planning |
| **Senior Counsellor** | `counsellor.gmch@nhm.assam.gov.in` | Referral intake coordination, follow-up logging & clinical review notes |
| **Data Analyst** | `data.analyst@nhm.assam.gov.in` | Tele-MANAS CSV batch ingestion, quality checks & analytical models |
| **System & Security Admin** | `system.admin@nhm.assam.gov.in` | User management, DPDPA 2023 audit trails & system settings |

---

## 2. 10-Minute Demonstration Flow

### Step 1: Authentication & Role Switcher
1. Launch the platform at `http://localhost:3000`.
2. Notice the clean, official Navy Blue and Teal public health interface and persistent disclaimer:
   > *"PILOT DEMONSTRATION MODE: SYNTHETIC DATA ONLY — NOT ACTUAL PATIENT OR GOVERNMENT DATA."*
3. On the login screen, click **"State Administrator"** from the quick demo selector and click **"Sign In"**.

### Step 2: Mental Health Intelligence Dashboard
1. Inspect the summary metric cards:
   - Total records analysed: `1,050`
   - Active counsellors: `13`
   - Monthly client capacity: `1,395` (Caseload utilization: ~`83.2%`)
   - Follow-up completion rate: `55.1%` (highlighting a need for managerial intervention)
2. Examine the **Longitudinal Programme Activity & Referral Follow-up (12 Months)** area chart showing service request trends versus completed follow-ups.
3. Review the **Broad Service Request Categories** bar chart showing that "Stress & Academic Pressure" and "General Anxiety" constitute the primary help-seeking topics.
4. Test the **District Filter**: Select "Kamrup Metro" and "Barpeta" to observe live metric recalculation from database queries.

### Step 3: Geographic Intelligence & Interactive Assam Map
1. Click **"District Intelligence"** in the sidebar.
2. Interact with the **Assam Geographical Service Intelligence Map**:
   - Hover and click on **Kamrup Metro** (highlighting GMCH, MMCH, Sonapur, Chandrapur).
   - Hover and click on **Barpeta** (highlighting FAAMC, Barpeta Civil Hospital, Sarbhog, Bajali).
3. Review the block-level capacity utilization gauges and status badges (**High Strain** in Dispur and FAAMC Barpeta Town).

### Step 4: AI Pattern Detection & Anomaly Alerts
1. Click **"AI Pattern Detection"** in the sidebar.
2. Click **"Execute AI Detection Cycle"** to trigger the Z-score and Isolation Forest detection engine live against database metrics.
3. Inspect alert **`ALT-2026-KM-001`**:
   - Metric: `Programme Service Request Volume` (+47.3% surge in Dispur).
   - Model: `Z-Score Anomaly Detector (z=2.68, threshold=2.0)`.
   - Explainability: Clear, non-clinical narrative explaining the student academic stress spike during exam season.
   - Suggested Action: Reallocate auxiliary counselling personnel or schedule mobile psychoeducation sessions.
4. Click **"Update Review Status"**, change status to `Under Investigation`, add a managerial note, and click **"Save Audit Decision"**.

### Step 5: AI-Assisted Outreach Planning & Resource Allocation
1. Click **"Outreach & Resources"** in the sidebar.
2. Click **"Run Planning Recommendation Engine"** to synthesize current demand, capacity gaps, and pending referrals.
3. Review recommendation **`REC-2026-KM-001`** ("Mobilize Community Mental Wellness & Screening Camp in Dispur"):
   - Inspect the 7 required fields: Supporting Evidence, Period, Gap, Suggested Intervention, Expected Benefit, Limitations/Uncertainty, and Approval Status.
4. Click **"Approve"** on the recommendation.
5. Scroll down to **"Community Outreach Camps"** and observe that the approved recommendation has been auto-staged into the scheduled camp registry.

### Step 6: Pseudonymous Referral Coordination & Follow-up
1. Click **"Referral Management"** in the sidebar.
2. Point out that all records utilize cryptographic pseudonyms (e.g., `PSEUDO-AS-XXXX`), ensuring data minimisation and DPDPA compliance.
3. Filter by follow-up status `Overdue` to isolate clients requiring re-contact.
4. Click **"Manage"** on a referral record: update status to `Follow-up Completed`, record check-in notes, and save.

### Step 7: Tele-MANAS Data Integration Hub
1. Click **"Tele-MANAS Data Hub"** in the sidebar.
2. Click **"Download Sample CSV Template"** to inspect the de-identified Tele-MANAS batch format.
3. Upload the sample CSV file.
4. Observe the automated parsing, duplicate detection, missing value imputation, and generation of a data quality score (`100% Valid`).

### Step 8: AI Planning Assistant (Data-Grounded Copilot)
1. Click **"AI Planning Assistant"** in the sidebar.
2. Click the suggested prompt:
   > *"Which district experienced the highest increase in service requests?"*
3. Observe the structured, data-grounded answer generated directly from database calculations (showing +6.3% growth in Barpeta with comparative figures).
4. Click:
   > *"Which areas have insufficient counselling capacity?"*
5. Verify that it identifies FAAMC Barpeta Town (93.8% utilization) and GMCH Dispur (91.7% utilization) without hallucinations.

### Step 9: Report Generation & Download
1. Click **"Reports & Analytics"** in the sidebar.
2. Click **"Download Official PDF Report"** — open the downloaded PDF and verify the Government of Assam / NHM headings, KPI tables, and persistent disclaimer.
3. Click **"Download Excel Spreadsheet"** — verify multi-sheet workbook generation.
4. Click **"Download Clean CSV"** — verify tabular raw data export.

### Step 10: Governance & Security Audit Trail
1. Click **"Governance Audit Logs"** in the sidebar.
2. Verify that every preceding action (login, alert review, recommendation approval, CSV import, report download) has been immutably recorded with UTC timestamp, user email, role, action code, and IP address.

