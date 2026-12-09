# Computational Economics Equilibrium Analyzer

An interactive web application for the computational analysis and visualization of economic equilibria. Choose a model, adjust its parameters in real time, and see how the equilibrium changes.

**Live app:** https://economic-equilibria-analyzer.vercel.app

![Home page](frontend/public/screenshots/Αρχική%20Σελίδα.png)

## Models

| Model | What it shows |
|---|---|
| **Supply–Demand** | Market equilibrium price and quantity, consumer and producer surplus, and the effect of a tax. |
| **Cournot** | Quantity competition between two firms, reaction functions and the Nash equilibrium. |
| **Solow** | Capital and output growth over time, the steady state, and technology shocks. |
| **IS–LM** | Joint goods- and money-market equilibrium, with fiscal and monetary policy changes. |

## Features

- Interactive sliders with instant recalculation
- Charts for every model
- Export of results to CSV and PDF
- English and Greek interface

## Tech stack

- **Frontend:** React, TypeScript, Vite, Chart.js (hosted on Vercel)
- **Backend:** Python, FastAPI (hosted on Render)

The backend solves the models; the frontend handles the controls, charts and exports.

## Project structure

```
backend/
  app/
    main.py          API endpoints
    schemas.py       Input validation
    models/          One solver per economic model
frontend/
  src/
    components/      One page per model
    services/api.ts  Calls to the backend
    i18n/            English and Greek text
    utils/           CSV and PDF export
```

## Running locally

**Backend** (Python 3.10+):

```bash
cd backend
python -m venv venv
venv\Scripts\activate          # macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

The API runs at http://127.0.0.1:8000 (interactive docs at `/docs`).

**Frontend** (Node.js 20+):

```bash
cd frontend
npm install
npm run dev
```

The app opens at http://localhost:5173 and connects to the local backend by default. To use another backend, set `VITE_API_BASE_URL`.

## License

Copyright © 2026 Argiris Batralis. All rights reserved. The code is public for viewing only; see [LICENSE](LICENSE). For permission to use any part of it, contact the author through GitHub.
