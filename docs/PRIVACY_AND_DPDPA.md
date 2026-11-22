# Privacy, Security and Governance Specification
## Alignment with the Digital Personal Data Protection Act (DPDPA), 2023
### Jajabor MindCare Intelligence — Challenge NESFIC-D-29

---

## 1. Regulatory Context

Mental health programme information is classified as sensitive personal data under modern data governance standards. In designing **Jajabor MindCare Intelligence** for the National Health Mission, Assam, the technology architecture adheres to the core mandates of the **Digital Personal Data Protection Act (DPDPA), 2023**, and the guidelines for health data stewardship under the Ayushman Bharat Digital Mission (ABDM).

> [!IMPORTANT]
> **Regulatory Disclaimer:**  
> Implementation of privacy-enhancing technical measures demonstrates privacy-by-design compliance. It does not constitute formal statutory or regulatory certification, which requires official government accreditation prior to production deployment with real citizen data.

---

## 2. Privacy-by-Design Architecture

### 2.1 Principle of Data Minimisation (Section 6(1) DPDPA)
The system collects and processes only the minimum data elements necessary for administrative resource allocation and outreach planning:
- **No Direct Identifiers:** Personal phone numbers, residential addresses, Aadhaar numbers, and patient names are completely omitted from administrative interfaces.
- **Cryptographic Pseudonymisation:** Referral records utilize rotating pseudonymous identifiers (e.g., `PSEUDO-AS-9921`). Re-identification keys are decoupled and maintained exclusively at authorized clinical delivery points.
- **Aggregated Statistical Reporting:** Public dashboards present block-level aggregates ($N \ge 5$) to prevent inadvertent individual re-identification.

### 2.2 Lawful Consent & Notice Logging (Section 5 & 6 DPDPA)
Every referral intake coordination record includes an auditable telephonic consent recording flag (`consent_recorded: true`).
- Records the date and originating service (Tele-MANAS helpline, outreach camp screening, or PHC intake).
- Individuals are informed that referral coordination is voluntary and restricted to designated government health facilities.

### 2.3 Strict Server-Side Role-Based Access Control (RBAC)
Client-side role gating is backed by rigorous FastAPI server-side dependency checks:
- **District Boundary Enforcement:** District Programme Managers are locked to their assigned administrative district. Queries attempting to access unauthorized districts return HTTP 403 Forbidden.
- **Sensitive Endpoint Protection:** User management, system configuration, and audit logs are restricted to authenticated System and State Administrators.

### 2.4 Immutable Audit Logging (Section 8 DPDPA)
All sensitive administrative interactions generate structured audit records:
- `LOGIN` and `FAILED_LOGIN_ATTEMPT`
- `DATASET_IMPORT` (with row count, duplicate stats, and hash)
- `REFERRAL_CREATE` and `REFERRAL_UPDATE`
- `REPORT_EXPORT` (PDF, Excel, CSV with user IP and district scope)
- `RECOMMENDATION_APPROVAL` and `ALERT_REVIEW`

Audit records are append-only and cannot be altered or removed through user interface operations.

---

## 3. Non-Diagnostic Boundary & Patient Safety

To prevent algorithmic harms and protect patient dignity:
1. **No Automated Diagnostic Labeling:** The platform does not classify individuals as mentally ill, suicidal, or requiring involuntary intervention.
2. **Administrative Decision Support Only:** AI outputs are framed strictly as administrative indicators (e.g., "Increased volume of adolescent stress calls detected; consider scheduling psychoeducation awareness sessions").
3. **Mandatory Human-in-the-Loop:** No clinical resources are dispatched, and no facility caseload schedules are altered without explicit review and approval by an authorized programme manager.

---

## 4. Encryption Standards

- **In Transit:** All API interactions and client-server communications are configured for TLS 1.3 / HTTPS.
- **At Rest:** Database storage volumes support AES-256 block encryption. User credentials utilize cryptographically salted `bcrypt` password hashing.
- **Zero Third-Party LLM Leaks:** Sensitive interaction records and query parameters are never transmitted to external commercial LLM APIs. All query generation is executed against local database models.

