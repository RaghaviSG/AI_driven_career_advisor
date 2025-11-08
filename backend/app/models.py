from sqlalchemy import Column, Integer, String, Float, DateTime, Text
from datetime import datetime
from .database import Base

class ProcessData(Base):
    __tablename__ = "process_data"
    
    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, default=datetime.utcnow)
    production_speed = Column(Float)
    temperature = Column(Float)
    pressure = Column(Float)
    defect_rate = Column(Float)
    efficiency = Column(Float)
    dataset_name = Column(String)

class AnalysisResult(Base):
    __tablename__ = "analysis_results"
    
    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, default=datetime.utcnow)
    dataset_name = Column(String)
    model_type = Column(String)
    r2_score = Column(Float)
    mae = Column(Float)
    mse = Column(Float)
    feature_importance = Column(Text)
    
class Recommendation(Base):
    __tablename__ = "recommendations"
    
    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, default=datetime.utcnow)
    analysis_id = Column(Integer)
    parameter = Column(String)
    current_value = Column(Float)
    recommended_value = Column(Float)
    expected_improvement = Column(Float)
    description = Column(Text)
