from fastapi import FastAPI, UploadFile, File, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Dict, Union, Any
import pandas as pd
import io
import json
from datetime import datetime

from . import models
from .database import engine, get_db
from .ml_engine import ProcessOptimizationModel
from .data_generator import generate_synthetic_data

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="AI-Driven Process Optimization Advisor")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

ml_model = ProcessOptimizationModel()

@app.on_event("startup")
async def startup_event():
    """Train ML model on startup with sample data"""
    try:
        df = generate_synthetic_data(500)
        ml_model.train(df)
        print("ML models trained successfully on startup")
    except Exception as e:
        print(f"Warning: Failed to train models on startup: {e}")

@app.get("/")
async def root():
    return {
        "message": "AI-Driven Process Optimization Advisor API",
        "version": "1.0.0",
        "endpoints": ["/upload", "/analyze", "/predict", "/recommendations", "/history", "/sample-data"]
    }

@app.get("/sample-data")
async def get_sample_data():
    """Get synthetic sample data"""
    df = generate_synthetic_data(500)
    return {
        "data": df.to_dict(orient='records'),
        "columns": list(df.columns),
        "stats": {
            "total_rows": len(df),
            "efficiency_mean": float(df['efficiency'].mean()),
            "efficiency_std": float(df['efficiency'].std()),
            "defect_rate_mean": float(df['defect_rate'].mean()),
            "defect_rate_std": float(df['defect_rate'].std()),
            "temperature_mean": float(df['temperature'].mean()),
            "pressure_mean": float(df['pressure'].mean()),
            "production_speed_mean": float(df['production_speed'].mean())
        }
    }

@app.post("/upload")
async def upload_data(file: UploadFile = File(...), db: Session = Depends(get_db)):
    """Upload CSV data and store in database"""
    try:
        contents = await file.read()
        df = pd.read_csv(io.StringIO(contents.decode('utf-8')))
        
        required_columns = ['production_speed', 'temperature', 'pressure', 'defect_rate', 'efficiency']
        if not all(col in df.columns for col in required_columns):
            raise HTTPException(
                status_code=400, 
                detail=f"CSV must contain columns: {required_columns}"
            )
        
        dataset_name = (file.filename or 'unknown').replace('.csv', '')
        
        for _, row in df.iterrows():
            process_data = models.ProcessData(
                production_speed=float(row['production_speed']),
                temperature=float(row['temperature']),
                pressure=float(row['pressure']),
                defect_rate=float(row['defect_rate']),
                efficiency=float(row['efficiency']),
                dataset_name=dataset_name
            )
            db.add(process_data)
        
        db.commit()
        
        return {
            "message": "Data uploaded successfully",
            "dataset_name": dataset_name,
            "rows": len(df),
            "columns": list(df.columns)
        }
    
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/analyze")
async def analyze_data(data: Union[List[Dict], Dict], db: Session = Depends(get_db)):
    """Train ML model and analyze data"""
    try:
        if isinstance(data, list):
            df = pd.DataFrame(data)
            dataset_name = 'uploaded_data'
        elif 'data' in data and isinstance(data['data'], list):
            df = pd.DataFrame(data['data'])
            dataset_name = data.get('dataset_name', 'uploaded_data')
        else:
            df = pd.DataFrame([data])
            dataset_name = data.get('dataset_name', 'uploaded_data')
        
        metrics = ml_model.train(df)
        
        feature_importance = ml_model.get_feature_importance()
        
        analysis_result = models.AnalysisResult(
            dataset_name=dataset_name,
            model_type='RandomForestRegressor',
            r2_score=metrics['efficiency']['r2'],
            mae=metrics['efficiency']['mae'],
            mse=metrics['efficiency']['mse'],
            feature_importance=json.dumps(feature_importance)
        )
        db.add(analysis_result)
        db.commit()
        db.refresh(analysis_result)
        
        process_health = "optimal"
        if metrics['efficiency']['r2'] < 0.7:
            process_health = "critical"
        elif metrics['efficiency']['r2'] < 0.85:
            process_health = "acceptable"
        
        return {
            "analysis_id": analysis_result.id,
            "metrics": metrics,
            "feature_importance": feature_importance,
            "process_health": process_health,
            "timestamp": analysis_result.timestamp.isoformat()
        }
    
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/predict")
async def predict(params: Dict):
    """Predict efficiency and defect rate for given parameters"""
    try:
        production_speed = params['production_speed']
        temperature = params['temperature']
        pressure = params['pressure']
        
        prediction = ml_model.predict(production_speed, temperature, pressure)
        
        return {
            "prediction": prediction,
            "parameters": {
                "production_speed": production_speed,
                "temperature": temperature,
                "pressure": pressure
            }
        }
    
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/recommendations")
async def get_recommendations(params: Dict, db: Session = Depends(get_db)):
    """Get optimization recommendations"""
    try:
        recommendations = ml_model.generate_recommendations(params)
        
        analysis_id = params.get('analysis_id', 0)
        
        for rec in recommendations:
            recommendation = models.Recommendation(
                analysis_id=analysis_id,
                parameter=rec['parameter'],
                current_value=rec['current_value'],
                recommended_value=rec['recommended_value'],
                expected_improvement=rec['expected_improvement'],
                description=rec['description']
            )
            db.add(recommendation)
        
        db.commit()
        
        return {
            "recommendations": recommendations,
            "count": len(recommendations)
        }
    
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/history")
async def get_history(db: Session = Depends(get_db)):
    """Get analysis history"""
    try:
        analyses = db.query(models.AnalysisResult).order_by(
            models.AnalysisResult.timestamp.desc()
        ).limit(10).all()
        
        history = []
        for analysis in analyses:
            recommendations = db.query(models.Recommendation).filter(
                models.Recommendation.analysis_id == analysis.id
            ).all()
            
            history.append({
                "id": analysis.id,
                "timestamp": analysis.timestamp.isoformat(),
                "dataset_name": analysis.dataset_name,
                "model_type": analysis.model_type,
                "r2_score": analysis.r2_score,
                "mae": analysis.mae,
                "mse": analysis.mse,
                "feature_importance": json.loads(str(analysis.feature_importance)) if analysis.feature_importance is not None else {},
                "recommendations_count": len(recommendations)
            })
        
        return {
            "history": history,
            "total": len(history)
        }
    
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/export-report/{analysis_id}")
async def export_report(analysis_id: int, db: Session = Depends(get_db)):
    """Export analysis report as CSV data"""
    try:
        analysis = db.query(models.AnalysisResult).filter(
            models.AnalysisResult.id == analysis_id
        ).first()
        
        if not analysis:
            raise HTTPException(status_code=404, detail="Analysis not found")
        
        recommendations = db.query(models.Recommendation).filter(
            models.Recommendation.analysis_id == analysis_id
        ).all()
        
        report_data = {
            "analysis_summary": {
                "id": analysis.id,
                "timestamp": analysis.timestamp.isoformat(),
                "dataset": analysis.dataset_name,
                "model": analysis.model_type,
                "r2_score": analysis.r2_score,
                "mae": analysis.mae,
                "mse": analysis.mse
            },
            "recommendations": [
                {
                    "parameter": rec.parameter,
                    "current_value": rec.current_value,
                    "recommended_value": rec.recommended_value,
                    "expected_improvement": rec.expected_improvement,
                    "description": rec.description
                }
                for rec in recommendations
            ]
        }
        
        return report_data
    
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
