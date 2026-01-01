
# Product Requirements Document (PRD): Random Team Generator

| Project Metadata     | Details                                  |
| :------------------- | :---------------------------------------- |
| **Project Name**     | Random Team Generator               |
| **Version**          | 1.0.0                                    |
| **Status**           | Approved for Development                 |
| **Last Updated**     | December 31, 2025     |
| **Target Audience**  | Event organizers, internal teams, schools |
| **Deployment Model** | Client-side Web App                      |
| **Hosting**          | Static Hosting (Vercel / Netlify / cPanel)|

---

## 1. Executive Summary

**Random Team Generator** is a browser-based web application that helps users divide a list of participants into a configurable number of teams in a way that is *random-first* while still improving fairness.

The application guarantees near-equal team sizes and optionally considers gender balance and division diversity when such data exists. All processing is performed client-side, ensuring speed, privacy, and zero backend dependencies.

---

## 2. Product Philosophy & Scope Boundaries

### 2.1 Core Philosophy

- Randomness is prioritized to preserve trust and neutrality
- Fairness optimizations are soft, not absolute
- Constraints must be explainable and predictable
- Input data quality should not block usage
- Zero setup, zero authentication

### 2.2 Explicit Non-Goals

- Manual locking of participants
- User accounts or authentication
- Private Google Sheets (OAuth)
- Persistent storage or history
- Complex fairness tuning UI
- AI-based decision making

---

## 3. Technical Architecture & Stack

### 3.1 High-Level Architecture

Client-only data flow:

User Input → Parsing & Normalization → Team Generation Algorithm → UI Output

All logic runs in the browser.

---

### 3.2 Tech Stack

#### Frontend

- React + Vite
- TypeScript
- Tailwind CSS (UI)
- Libraries:
  - `xlsx` (Excel parsing)
  - `papaparse` (CSV parsing)

#### Backend

- None

#### External Data

- Public Google Sheets (fetched as CSV)

---

## 4. Functional Requirements

### 4.1 Data Input

- **REQ-01:** Users may upload `.xls` or `.xlsx` files
- **REQ-02:** Users may paste a public Google Sheets URL
- **REQ-03:** System must parse data entirely client-side
- **REQ-04:** System must detect available columns automatically

### 4.2 Column Handling

- **REQ-05:** A `Name` column is mandatory
- **REQ-06:** `Division` column is optional
- **REQ-07:** `Gender` column is optional
- **REQ-08:** Missing optional columns must not block generation

### 4.3 Team Configuration

- **REQ-09:** User must input number of teams (X)
- **REQ-10:** Team size difference must not exceed 1
- **REQ-11:** Team count cannot exceed participant count

### 4.4 Team Generation

- **REQ-12:** Teams must be generated randomly
- **REQ-13:** Re-roll must be possible without re-upload
- **REQ-14:** Each re-roll must produce a new random seed

### 4.5 Gender Balancing

- **REQ-15:** Gender values are free-text
- **REQ-16:** Unknown or empty gender values are treated as neutral
- **REQ-17:** Partial gender data must still be considered

### 4.6 Division Balancing

- **REQ-18:** Each participant has a single division
- **REQ-19:** System should minimize duplicate divisions per team
- **REQ-20:** Division balancing must not override randomness

### 4.7 Export

- **REQ-21:** Users can export results as CSV
- **REQ-22:** Users can export results as Excel

---

## 5. Team Generation Logic

### 5.1 Constraint Priority

1. **Team size balance** (hard constraint)
2. **Randomness**
3. **Gender balance**
4. **Division diversity**

### 5.2 Algorithm Strategy

1. Randomly shuffle participants
2. Generate multiple candidate distributions
3. Reject invalid team size distributions
4. Apply penalty scoring:
   - Gender imbalance penalty
   - Division duplication penalty
5. Select the lowest-penalty candidate

Randomness remains the dominant factor.

---

## 6. Data Model (Client-side)

### Participant

```
name: string
division?: string
gender?: string
```

### Team

```
team_id: number
members: Participant[]
```

---

## 7. UI / UX Guidelines

- Single-page application
- Clear indication when optional columns are missing
- Fast feedback (< 1 second for 400 rows)
- Prominent **Generate** and **Re-roll** actions
- Readable team grouping layout

---

## 8. Error Handling & Validation

| Scenario | Expected Behavior |
|-------|------------------|
| Missing Name column | Block generation with error |
| Invalid file format | Show validation message |
| Team count too large | Prevent generation |
| Empty dataset | Show user-friendly warning |

---

## 9. Performance, Security & Reliability

| Area | Requirement |
|---|---|
| Performance | < 3 seconds for 400 participants |
| Data Privacy | No data sent to server |
| Security | No persistent storage |
| Compatibility | Modern evergreen browsers |

---

## 10. Risk Assessment & Mitigation

| Risk | Severity | Mitigation |
|---|---|---|
| Perceived unfair teams | Medium | Re-roll + randomness-first |
| Skewed division data | Medium | Soft penalties only |
| Large dataset slowdown | Low | Limit candidate attempts |
| Overengineering | High | Client-only architecture |

---

## 11. Roadmap

1. Core team generation logic
2. Excel & Google Sheets parsing
3. Export functionality
4. UI polish & UX improvements
