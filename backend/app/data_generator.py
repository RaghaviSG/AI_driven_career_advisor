import pandas as pd
import numpy as np
from datetime import datetime, timedelta

def generate_synthetic_data(num_samples=500):
    """Generate synthetic industrial process data"""
    np.random.seed(42)
    
    dates = [datetime.now() - timedelta(hours=i) for i in range(num_samples)]
    
    temperature = np.random.uniform(150, 250, num_samples)
    pressure = np.random.uniform(20, 60, num_samples)
    production_speed = np.random.uniform(50, 150, num_samples)
    
    efficiency = (
        0.4 * (temperature / 200) +
        0.3 * (pressure / 40) +
        0.3 * (production_speed / 100) +
        np.random.normal(0, 0.1, num_samples)
    ) * 100
    
    efficiency = np.clip(efficiency, 40, 100)
    
    defect_rate = (
        -0.3 * (temperature / 200) +
        0.4 * (pressure / 40) +
        0.3 * (production_speed / 100) +
        np.random.normal(0, 0.15, num_samples)
    ) * 10
    
    defect_rate = np.clip(defect_rate, 0.5, 15)
    
    data = pd.DataFrame({
        'timestamp': dates,
        'production_speed': np.round(production_speed, 2),
        'temperature': np.round(temperature, 2),
        'pressure': np.round(pressure, 2),
        'defect_rate': np.round(defect_rate, 2),
        'efficiency': np.round(efficiency, 2)
    })
    
    return data

def save_sample_dataset():
    """Save a sample dataset to CSV"""
    data = generate_synthetic_data()
    data.to_csv('backend/data/sample_process_data.csv', index=False)
    return data
