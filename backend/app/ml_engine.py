import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import r2_score, mean_absolute_error, mean_squared_error
import joblib
import json

class ProcessOptimizationModel:
    def __init__(self):
        self.model_efficiency = None
        self.model_defect = None
        self.feature_names = ['production_speed', 'temperature', 'pressure']
        self.efficiency_importance = None
        self.defect_importance = None
        
    def train(self, df):
        """Train models to predict efficiency and defect rate"""
        X = df[self.feature_names]
        y_efficiency = df['efficiency']
        y_defect = df['defect_rate']
        
        X_train, X_test, y_eff_train, y_eff_test = train_test_split(
            X, y_efficiency, test_size=0.2, random_state=42
        )
        _, _, y_def_train, y_def_test = train_test_split(
            X, y_defect, test_size=0.2, random_state=42
        )
        
        self.model_efficiency = RandomForestRegressor(n_estimators=100, random_state=42)
        self.model_efficiency.fit(X_train, y_eff_train)
        
        self.model_defect = RandomForestRegressor(n_estimators=100, random_state=42)
        self.model_defect.fit(X_train, y_def_train)
        
        y_eff_pred = self.model_efficiency.predict(X_test)
        y_def_pred = self.model_defect.predict(X_test)
        
        self.efficiency_importance = dict(zip(
            self.feature_names, 
            self.model_efficiency.feature_importances_
        ))
        self.defect_importance = dict(zip(
            self.feature_names,
            self.model_defect.feature_importances_
        ))
        
        metrics = {
            'efficiency': {
                'r2': float(r2_score(y_eff_test, y_eff_pred)),
                'mae': float(mean_absolute_error(y_eff_test, y_eff_pred)),
                'mse': float(mean_squared_error(y_eff_test, y_eff_pred))
            },
            'defect_rate': {
                'r2': float(r2_score(y_def_test, y_def_pred)),
                'mae': float(mean_absolute_error(y_def_test, y_def_pred)),
                'mse': float(mean_squared_error(y_def_test, y_def_pred))
            }
        }
        
        return metrics
    
    def predict(self, production_speed, temperature, pressure):
        """Predict efficiency and defect rate for given parameters"""
        if self.model_efficiency is None or self.model_defect is None:
            raise ValueError("Models not trained yet")
        
        X = np.array([[production_speed, temperature, pressure]])
        
        efficiency = float(self.model_efficiency.predict(X)[0])
        defect_rate = float(self.model_defect.predict(X)[0])
        
        return {
            'efficiency': round(efficiency, 2),
            'defect_rate': round(defect_rate, 2)
        }
    
    def get_feature_importance(self):
        """Get feature importance for both models"""
        return {
            'efficiency': self.efficiency_importance,
            'defect_rate': self.defect_importance
        }
    
    def generate_recommendations(self, current_params):
        """Generate optimization recommendations"""
        recommendations = []
        
        current_speed = current_params['production_speed']
        current_temp = current_params['temperature']
        current_pressure = current_params['pressure']
        
        current_pred = self.predict(current_speed, current_temp, current_pressure)
        
        temp_increase = self.predict(current_speed, current_temp + 10, current_pressure)
        if temp_increase['efficiency'] > current_pred['efficiency']:
            improvement = temp_increase['efficiency'] - current_pred['efficiency']
            recommendations.append({
                'parameter': 'temperature',
                'current_value': current_temp,
                'recommended_value': current_temp + 10,
                'expected_improvement': round(improvement, 2),
                'description': f"Increase temperature by 10°C to improve efficiency by {improvement:.1f}%"
            })
        
        temp_decrease = self.predict(current_speed, current_temp - 10, current_pressure)
        if temp_decrease['defect_rate'] < current_pred['defect_rate']:
            improvement = current_pred['defect_rate'] - temp_decrease['defect_rate']
            recommendations.append({
                'parameter': 'temperature',
                'current_value': current_temp,
                'recommended_value': current_temp - 10,
                'expected_improvement': round(improvement, 2),
                'description': f"Decrease temperature by 10°C to reduce defect rate by {improvement:.1f}%"
            })
        
        pressure_increase = self.predict(current_speed, current_temp, current_pressure + 5)
        if pressure_increase['efficiency'] > current_pred['efficiency']:
            improvement = pressure_increase['efficiency'] - current_pred['efficiency']
            recommendations.append({
                'parameter': 'pressure',
                'current_value': current_pressure,
                'recommended_value': current_pressure + 5,
                'expected_improvement': round(improvement, 2),
                'description': f"Increase pressure by 5 bar to improve efficiency by {improvement:.1f}%"
            })
        
        speed_adjustment = self.predict(current_speed - 10, current_temp, current_pressure)
        if speed_adjustment['defect_rate'] < current_pred['defect_rate']:
            improvement = current_pred['defect_rate'] - speed_adjustment['defect_rate']
            recommendations.append({
                'parameter': 'production_speed',
                'current_value': current_speed,
                'recommended_value': current_speed - 10,
                'expected_improvement': round(improvement, 2),
                'description': f"Reduce production speed by 10 units to reduce defect rate by {improvement:.1f}%"
            })
        
        recommendations.sort(key=lambda x: x['expected_improvement'], reverse=True)
        
        return recommendations[:3]
    
    def save_model(self, path='backend/models/'):
        """Save trained models"""
        import os
        os.makedirs(path, exist_ok=True)
        joblib.dump(self.model_efficiency, f'{path}efficiency_model.pkl')
        joblib.dump(self.model_defect, f'{path}defect_model.pkl')
    
    def load_model(self, path='backend/models/'):
        """Load saved models"""
        self.model_efficiency = joblib.load(f'{path}efficiency_model.pkl')
        self.model_defect = joblib.load(f'{path}defect_model.pkl')
