# -*- coding: utf-8 -*-
"""
Train and save the AQI prediction model
"""

import pandas as pd
import numpy as np
import joblib
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_percentage_error, mean_squared_error, r2_score

# Load Dataset
file_path = "daily_indian_aqi_dataset.csv"
df = pd.read_csv(file_path)

print("Dataset Loaded Successfully!")
print("Dataset Shape:", df.shape)

# Preprocessing - Remove missing values
df = df.dropna()

# Features
features = [
    "PM2.5",
    "PM10",
    "NO2",
    "CO",
    "O3",
    "SO2",
    "Temperature",
    "Humidity"
]

X = df[features]
y = df["AQI"]

print("\nFeatures Used:")
print(X.columns)

# Feature Scaling
scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)
X = pd.DataFrame(X_scaled, columns=features, index=X.index)

# Train-Test Split
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.3, random_state=42
)

# Train Random Forest Model
rf_model = RandomForestRegressor(
    n_estimators=200,
    random_state=42
)

rf_model.fit(X_train, y_train)

print("\nModel Training Completed!")

# Predictions
y_pred = rf_model.predict(X_test)

# Evaluation Metrics
mape = mean_absolute_percentage_error(y_test, y_pred)
mse = mean_squared_error(y_test, y_pred)
rmse = np.sqrt(mse)
r2 = r2_score(y_test, y_pred)

print("\n===== Model Evaluation Metrics =====")
print("R2 Score (Accuracy):", r2)
print("MAPE:", mape)
print("MSE:", mse)
print("RMSE:", rmse)

# Save model and scaler
joblib.dump(rf_model, 'aqi_model.pkl')
joblib.dump(scaler, 'scaler.pkl')
print("\nModel and Scaler saved successfully!")
