# 🏭 AI-Driven Process Optimization Advisor

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Python](https://img.shields.io/badge/python-3.9%2B-blue)
![React](https://img.shields.io/badge/react-18.2-61DAFB)
![FastAPI](https://img.shields.io/badge/FastAPI-0.104-009688)
![Status](https://img.shields.io/badge/status-active-success)

> **Optimize your manufacturing processes with the power of Artificial Intelligence.**

The **AI-Driven Process Optimization Advisor** is a cutting-edge solution designed to analyze manufacturing data, predict outcomes, and provide actionable recommendations to maximize efficiency and minimize defects. Leveraging advanced Machine Learning algorithms, it turns raw data into strategic insights.

---

## 🚀 Key Features

*   **📊 Intelligent Data Analysis**: Upload your process data (CSV) and get instant insights into efficiency trends and defect rates.
*   **🤖 Predictive Modeling**: Utilizes **Random Forest Regressors** to predict process outcomes based on variable parameters like temperature, pressure, and speed.
*   **💡 Smart Recommendations**: Generates AI-powered suggestions to optimize process parameters for higher efficiency and lower waste.
*   **📑 Automated Reporting**: Export comprehensive PDF reports with executive summaries, performance metrics, and detailed recommendations.
*   **📈 Interactive Dashboards**: Visualize data with dynamic charts and track historical analysis results.
*   **🏥 Health Monitoring**: Automatically classifies process health as **Optimal**, **Acceptable**, or **Critical**.

---

## 🛠️ Tech Stack

### Backend
*   **Framework**: FastAPI (High-performance async API)
*   **ML Engine**: Scikit-learn (Random Forest), Pandas, NumPy
*   **Database**: SQLAlchemy (SQLite)
*   **Report Generation**: ReportLab

### Frontend
*   **Framework**: React (Vite)
*   **Styling**: TailwindCSS
*   **Visualization**: Chart.js, React-Chartjs-2
*   **HTTP Client**: Axios

---

## 🏁 Getting Started

Follow these instructions to set up the project locally.

### Prerequisites
*   Python 3.9+
*   Node.js 16+
*   npm or yarn

### Installation

1.  **Clone the repository**
    ```bash
    git clone https://github.com/yourusername/process-optimization-advisor.git
    cd process-optimization-advisor
    ```

2.  **Backend Setup**
    ```bash
    cd backend
    python -m venv venv
    # Windows
    venv\Scripts\activate
    # macOS/Linux
    source venv/bin/activate
    
    pip install -r requirements.txt
    cd ..
    ```

3.  **Frontend Setup**
    ```bash
    cd frontend
    npm install
    cd ..
    ```

### Running the Application

You can start the application using the provided script or manually.

**Option 1: Quick Start (Bash/Git Bash)**
```bash
./start.sh
```

**Option 2: Manual Start**

*Terminal 1 (Backend):*
```bash
cd backend
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

*Terminal 2 (Frontend):*
```bash
cd frontend
npm run dev
```

Access the application at: `http://localhost:5000`

---

## 🧠 How It Works

1.  **Data Ingestion**: The system accepts CSV files containing historical process data.
2.  **Model Training**: It trains a custom ML model on-the-fly specific to your dataset.
3.  **Simulation & Prediction**: The engine simulates various parameter combinations to find optimal settings.
4.  **Insight Generation**: It compares current performance against potential improvements to generate ranked recommendations.

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
