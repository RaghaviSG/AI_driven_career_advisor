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
    """Export analysis report as PDF"""
    from fastapi.responses import StreamingResponse
    from reportlab.lib import colors
    from reportlab.lib.pagesizes import letter, A4
    from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
    from reportlab.lib.units import inch
    from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, PageBreak
    from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT
    import io
    
    try:
        analysis = db.query(models.AnalysisResult).filter(
            models.AnalysisResult.id == analysis_id
        ).first()
        
        if not analysis:
            raise HTTPException(status_code=404, detail="Analysis not found")
        
        recommendations = db.query(models.Recommendation).filter(
            models.Recommendation.analysis_id == analysis_id
        ).all()
        
        # Create PDF in memory
        buffer = io.BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=letter, topMargin=0.5*inch, bottomMargin=0.5*inch)
        story = []
        
        # Styles
        styles = getSampleStyleSheet()
        title_style = ParagraphStyle(
            'CustomTitle',
            parent=styles['Heading1'],
            fontSize=24,
            textColor=colors.HexColor('#00D4FF'),
            spaceAfter=30,
            alignment=TA_CENTER,
            fontName='Helvetica-Bold'
        )
        heading_style = ParagraphStyle(
            'CustomHeading',
            parent=styles['Heading2'],
            fontSize=16,
            textColor=colors.HexColor('#00D4FF'),
            spaceAfter=12,
            spaceBefore=12,
            fontName='Helvetica-Bold'
        )
        normal_style = styles['Normal']
        normal_style.fontSize = 11
        
        # Title
        story.append(Paragraph("AI PROCESS OPTIMIZATION ADVISOR", title_style))
        story.append(Paragraph("Analysis Report", ParagraphStyle(
            'Subtitle',
            parent=styles['Normal'],
            fontSize=14,
            textColor=colors.grey,
            alignment=TA_CENTER,
            spaceAfter=20
        )))
        story.append(Spacer(1, 0.3*inch))
        
        # Executive Summary
        story.append(Paragraph("EXECUTIVE SUMMARY", heading_style))
        
        summary_data = [
            ['Report ID:', f"#{analysis.id}"],
            ['Generated:', datetime.fromisoformat(analysis.timestamp.isoformat()).strftime('%B %d, %Y at %I:%M %p')],
            ['Dataset:', analysis.dataset_name],
            ['ML Model:', analysis.model_type],
        ]
        
        summary_table = Table(summary_data, colWidths=[2*inch, 4*inch])
        summary_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (0, -1), colors.HexColor('#1a1a2e')),
            ('TEXTCOLOR', (0, 0), (0, -1), colors.HexColor('#00D4FF')),
            ('TEXTCOLOR', (1, 0), (-1, -1), colors.white),
            ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, -1), 10),
            ('PADDING', (0, 0), (-1, -1), 8),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.grey),
        ]))
        story.append(summary_table)
        story.append(Spacer(1, 0.3*inch))
        
        # Performance Metrics
        story.append(Paragraph("MODEL PERFORMANCE METRICS", heading_style))
        
        health_status = 'OPTIMAL ✓'
        health_color = colors.green
        if analysis.r2_score < 0.7:
            health_status = 'CRITICAL ⚠'
            health_color = colors.red
        elif analysis.r2_score < 0.85:
            health_status = 'ACCEPTABLE ⚠'
            health_color = colors.orange
        
        metrics_data = [
            ['Metric', 'Value', 'Interpretation'],
            ['R² Score', f"{analysis.r2_score:.4f}", f"{(analysis.r2_score * 100):.1f}% accuracy"],
            ['MAE', f"{analysis.mae:.4f}", 'Mean Absolute Error'],
            ['MSE', f"{analysis.mse:.4f}", 'Mean Squared Error'],
            ['Health Status', health_status, 'Overall Process Health'],
        ]
        
        metrics_table = Table(metrics_data, colWidths=[2*inch, 1.5*inch, 2.5*inch])
        metrics_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1a1a2e')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.HexColor('#00D4FF')),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 11),
            ('TEXTCOLOR', (0, 1), (-1, -1), colors.white),
            ('FONTSIZE', (0, 1), (-1, -1), 10),
            ('PADDING', (0, 0), (-1, -1), 8),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.grey),
            ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.HexColor('#2a2a3e'), colors.HexColor('#1a1a2e')]),
        ]))
        story.append(metrics_table)
        story.append(Spacer(1, 0.3*inch))
        
        # Recommendations
        if recommendations:
            story.append(Paragraph("OPTIMIZATION RECOMMENDATIONS", heading_style))
            story.append(Spacer(1, 0.1*inch))
            
            rec_data = [['#', 'Parameter', 'Current', 'Recommended', 'Improvement', 'Priority']]
            
            for idx, rec in enumerate(recommendations, 1):
                priority = 'HIGH' if rec.expected_improvement > 10 else 'MEDIUM' if rec.expected_improvement > 5 else 'LOW'
                rec_data.append([
                    str(idx),
                    rec.parameter.replace('_', ' ').title(),
                    f"{rec.current_value:.2f}",
                    f"{rec.recommended_value:.2f}",
                    f"+{rec.expected_improvement:.1f}%",
                    priority
                ])
            
            rec_table = Table(rec_data, colWidths=[0.4*inch, 1.8*inch, 1*inch, 1.2*inch, 1*inch, 0.8*inch])
            rec_table.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1a1a2e')),
                ('TEXTCOLOR', (0, 0), (-1, 0), colors.HexColor('#00D4FF')),
                ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
                ('FONTSIZE', (0, 0), (-1, 0), 10),
                ('TEXTCOLOR', (0, 1), (-1, -1), colors.white),
                ('FONTSIZE', (0, 1), (-1, -1), 9),
                ('PADDING', (0, 0), (-1, -1), 6),
                ('GRID', (0, 0), (-1, -1), 0.5, colors.grey),
                ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.HexColor('#2a2a3e'), colors.HexColor('#1a1a2e')]),
                ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ]))
            story.append(rec_table)
            story.append(Spacer(1, 0.2*inch))
            
            # Detailed Recommendations
            story.append(Paragraph("DETAILED RECOMMENDATIONS", heading_style))
            for idx, rec in enumerate(recommendations, 1):
                story.append(Paragraph(f"<b>{idx}. {rec.parameter.replace('_', ' ').title()}</b>", normal_style))
                story.append(Paragraph(f"   {rec.description}", normal_style))
                story.append(Spacer(1, 0.1*inch))
            
            # Summary Stats
            story.append(Spacer(1, 0.2*inch))
            story.append(Paragraph("IMPROVEMENT SUMMARY", heading_style))
            total_improvement = sum(rec.expected_improvement for rec in recommendations)
            avg_improvement = total_improvement / len(recommendations) if recommendations else 0
            max_improvement = max((rec.expected_improvement for rec in recommendations), default=0)
            
            summary_stats = [
                ['Total Recommendations:', str(len(recommendations))],
                ['Average Expected Improvement:', f"{avg_improvement:.2f}%"],
                ['Maximum Potential Improvement:', f"{max_improvement:.2f}%"],
            ]
            
            stats_table = Table(summary_stats, colWidths=[3*inch, 2*inch])
            stats_table.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (0, -1), colors.HexColor('#1a1a2e')),
                ('TEXTCOLOR', (0, 0), (0, -1), colors.HexColor('#00D4FF')),
                ('TEXTCOLOR', (1, 0), (-1, -1), colors.white),
                ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
                ('FONTSIZE', (0, 0), (-1, -1), 11),
                ('PADDING', (0, 0), (-1, -1), 8),
                ('GRID', (0, 0), (-1, -1), 0.5, colors.grey),
            ]))
            story.append(stats_table)
        
        # Next Steps
        story.append(Spacer(1, 0.3*inch))
        story.append(Paragraph("NEXT STEPS", heading_style))
        next_steps = [
            "1. Review high-priority recommendations first",
            "2. Implement changes in a controlled test environment",
            "3. Monitor process metrics after implementation",
            "4. Run a new analysis to validate improvements",
            "5. Document all changes and maintain version control"
        ]
        for step in next_steps:
            story.append(Paragraph(step, normal_style))
            story.append(Spacer(1, 0.05*inch))
        
        # Footer
        story.append(Spacer(1, 0.5*inch))
        footer_style = ParagraphStyle(
            'Footer',
            parent=styles['Normal'],
            fontSize=8,
            textColor=colors.grey,
            alignment=TA_CENTER
        )
        story.append(Paragraph(f"Report generated by AI Process Optimization Advisor v1.0", footer_style))
        story.append(Paragraph(f"© {datetime.now().year} - All Rights Reserved", footer_style))
        
        # Build PDF
        doc.build(story)
        buffer.seek(0)
        
        return StreamingResponse(
            buffer,
            media_type="application/pdf",
            headers={
                "Content-Disposition": f"attachment; filename=optimization_report_{analysis_id}.pdf"
            }
        )
    
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)
