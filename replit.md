# AI-Driven Process Optimization Advisor

## Overview
A full-stack web application that analyzes industrial process data and provides AI-powered optimization recommendations using machine learning.

## Tech Stack
- **Frontend**: React, Vite, TailwindCSS, Chart.js, React Router
- **Backend**: FastAPI (Python), scikit-learn, Pandas, NumPy, SQLAlchemy
- **Database**: SQLite
- **ML Models**: RandomForestRegressor for efficiency and defect rate prediction

## Project Structure
```
.
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI application with all endpoints
│   │   ├── models.py            # SQLAlchemy database models
│   │   ├── database.py          # Database configuration
│   │   ├── ml_engine.py         # Machine learning engine
│   │   └── data_generator.py   # Synthetic data generator
│   ├── data/                    # Data storage
│   ├── models/                  # Saved ML models
│   └── requirements.txt         # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── components/         # React components (Sidebar, DataTable, etc.)
│   │   ├── pages/              # Main pages (Dashboard, Upload, Optimize, History)
│   │   ├── services/           # API service layer
│   │   ├── App.jsx             # Main application component
│   │   └── main.jsx            # Application entry point
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
└── replit.md                   # This file
```

## Features Implemented
1. **Data Upload Module**: CSV upload and sample data generation
2. **Visualization Dashboard**: Interactive charts with Chart.js showing efficiency, defect rates
3. **AI Analysis Engine**: RandomForestRegressor models for predictions
4. **Optimization Advisor**: AI-powered parameter recommendations
5. **Interactive Simulation Panel**: Real-time predictions with adjustable parameters
6. **Database Integration**: SQLite for storing datasets, analyses, and recommendations
7. **Report Generation**: CSV export functionality
8. **Futuristic UI**: Dark theme with neon blue accents and glassmorphism effects
9. **Process Health Indicator**: Visual status indicator (optimal/acceptable/critical)
10. **Performance Metrics**: Display R², MAE, MSE metrics

## API Endpoints
- `GET /` - API information
- `GET /sample-data` - Get synthetic sample data
- `POST /upload` - Upload CSV data
- `POST /analyze` - Train ML model and analyze data
- `POST /predict` - Predict efficiency and defect rate
- `POST /recommendations` - Get optimization recommendations
- `GET /history` - Get analysis history
- `GET /export-report/{analysis_id}` - Export analysis report

## Recent Changes
- 2025-11-08: Initial project setup with full-stack implementation
- Created FastAPI backend with ML engine and database models
- Built React frontend with TailwindCSS and Chart.js
- Implemented all core features and UI components

## How to Run
The application runs with a single workflow that starts both the backend (FastAPI on port 8000) and frontend (Vite on port 5000) servers.
