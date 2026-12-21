# CommitIQ

**Codebase Intelligence & Maintainability Platform**

CommitIQ is a full-stack platform designed to help developers understand, analyze, and improve the maintainability of their codebases.

The goal is to transform raw codebase information into meaningful insights that help developers identify potential issues and make better engineering decisions.

## Problem Statement

As software projects grow, understanding their structure, tracking code quality, and identifying maintainability issues becomes increasingly difficult.

CommitIQ aims to simplify this process by providing an organized way to inspect codebases and generate actionable insights.

## Tech Stack

**Frontend**
- React
- TypeScript
- Vite

**Backend**
- Node.js
- Express.js
- TypeScript

**Development Tools**
- Git & GitHub
- Prettier
- ESLint

## Project Structure

```text
CommitIQ/
├── client/          # React frontend
│   └── src/
├── server/          # Express backend
│   └── src/
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites
- Node.js
- npm
- Git

### 1. Clone the repository

```bash
git clone https://github.com/shubha610/CommitIQ.git
cd CommitIQ
```

### 2. Start the frontend

```bash
cd client
npm install
npm run dev
```

### 3. Start the backend

Open another terminal:

```bash
cd server
npm install
npm run dev
```

The frontend runs at `http://localhost:5173`.

The backend runs at `http://localhost:5000`.

### API Health Check

```text
GET /api/health
```

Returns a JSON response confirming that the backend API is running.

## Development Status

CommitIQ is currently under active development.

The initial frontend and backend environments have been configured, and the first API endpoint is operational.

More features will be documented as they are implemented.

## Author

Shubha P

Information Science & Engineering