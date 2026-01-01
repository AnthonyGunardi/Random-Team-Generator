# Random Team Generator

A responsive, self-hosted web application for generating balanced random teams from participant lists. Supports CSV, Excel, and Google Sheets inputs with advanced balancing logic for gender and division/department.

## Features

- **Flexible Input Methods**:
  - **File Upload**: Drag & drop support for CSV (`.csv`), Excel (`.xlsx`, `.xls`), and text files.
  - **Google Sheets**: Direct import via public URL (automatically handles `/edit` vs `/export` conversion).
- **Smart Data Parsing**:
  - Automatically normalizes headers (case-insensitive, whitespace handling).
  - Supports standard columns: `Name`, `Gender`, `Division`/`Department`.
- **Intelligent Balancing**:
  - Ensures teams are balanced by **Gender** and **Division** where possible.
  - Distributes remaining members randomly.
  - Handles uneven team sizes gracefully.
- **Interactive UI**:
  - Live configuration for number of teams.
  - Real-time error feedback and validation.
  - **Guide Modal**: Built-in instructions for quick onboarding.
- **Export Capabilities**:
  - Download generated teams as a formatted Excel (`.xlsx`) file.
  - Includes summary stats per team.

## Tech Stack

### Core Runtime
- **UI Framework**: React 19
- **Language**: TypeScript

### Build & Tooling
- **Bundler / Dev Server**: Vite

### Styling System
- **CSS Framework**: Tailwind CSS v4

### State & Logic Architecture
- **State Model**: Local and domain-driven state via React Hooks
- **Business Logic**: Encapsulated in custom hooks (e.g. `useTeamGenerator`)

### Client-side Data Processing
- **Excel Handling**: `exceljs`
- **CSV Parsing**: `papaparse`

### Testing & Quality
- **Unit Testing**: `vitest`
- **Component Testing**: `@testing-library/react`

## Installation

1.  **Clone the repository**:
    ```bash
    git clone <repository-url>
    cd Random-Team-Generator
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Start the development server**:
    ```bash
    npm run dev
    ```

## Usage

1.  **Prepare your data**:
    - **CSV/Excel**: Ensure you have columns for `Name`, `Gender` (M/F), and `Division`.
    - **Example**:
      | Name      | Gender | Division    |
      | :--- | :--- | :--- |
      | Alice     | F      | Engineering |
      | Bob       | M      | Sales       |
2.  **Upload or Connect**:
    - JSON/CSV file: Drag into the upload area.
    - Google Sheet: Paste the public link.
3.  **Configure**: Use the **Configuration** panel to set the desired number of teams.
4.  **Generate**: Click **Generate Teams**.
5.  **Export**: Click **Export to Excel** to save the results.

## Testing

The project maintains high testing standards with strict coverage rules.

### Running Tests
```bash
npm test
```

### Coverage Report
The project enforces **>95% coverage** on all metrics. Current status:
- **Statements**: 100%
- **Branches**: 96%+
- **Functions**: 100%
- **Lines**: 100%

## Project Structure

The project follows a feature-based architecture to ensure scalability and maintainability.

```
Random-Team-Generator/
├── src/
│   ├── components/                 # Shared UI Components (Global)
│   │   ├── GuideModal.tsx          # Instructions modal
│   │   ├── Header.tsx              # App header & navigation
│   │   ├── Layout.tsx              # Main layout wrapper
│   │   └── Footer.tsx              # App footer
│   │
│   ├── features/                   # Feature-Specific Modules
│   │   └── team-generator/         # Core Team Generation Feature
│   │       ├── components/         # Feature-specific UI
│   │       │   ├── ConfigurationForm.tsx
│   │       │   ├── FileUpload.tsx
│   │       │   ├── TeamList.tsx
│   │       │   └── TeamCard.tsx
│   │       ├── hooks/              # Custom Hooks
│   │       │   └── useTeamGenerator.ts # Main state definition
│   │       ├── logic/              # Business Logic (Pure Functions)
│   │       │   └── algorithm.ts    # Balancing algorithm
│   │       ├── utils/              # Feature Utilities
│   │       │   ├── dataParsers.ts  # CSV/Excel parsing logic
│   │       │   └── exportUtils.ts  # Excel export logic
│   │       └── types.ts            # TypeScript definitions
│   │
│   ├── tests/                      # Unit & Integration Tests
│   ├── App.tsx                     # Main Application Entry
│   └── index.css                   # Global Styles (Tailwind)
│
├── public/                         # Static Assets
├── generate_dummy_data.js          # Script to generate test data
├── PRD.md                          # Product Requirements Document
└── Coding_Rules.md                 # Project Coding Standards
```

### Key Directories

- **`src/features/team-generator`**: Encapsulates everything related to the team generation domain. This isolation allows the feature to be easily maintained or moved.
  - **`logic/algorithm.ts`**: contains the core "Random-First" balancing algorithm.
  - **`utils/dataParsers.ts`**: handles the complexity of normalizing different input formats (CSV vs Excel, different column names).
- **`src/tests`**: Mirroring the source structure, these files facilitate high code coverage (>96%) and ensure reliability.

## Preview

![Dashboard](preview/01.png)
*Team Generator Dashboard*

![Results](preview/02.png)
*Generated Teams*
