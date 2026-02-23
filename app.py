from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import numpy as np
import os

app = Flask(__name__)
CORS(app)  # Enable CORS for frontend communication

# Load the trained model and scaler
MODEL_PATH = 'aqi_model.pkl'
SCALER_PATH = 'scaler.pkl'

if os.path.exists(MODEL_PATH) and os.path.exists(SCALER_PATH):
    model = joblib.load(MODEL_PATH)
    scaler = joblib.load(SCALER_PATH)
    print("✓ Model and Scaler loaded successfully!")
else:
    print("⚠ Model or Scaler file not found. Please run train_model.py first.")
    model = None
    scaler = None

# Feature names
FEATURES = ["PM2.5", "PM10", "NO2", "CO", "O3", "SO2", "Temperature", "Humidity"]

@app.route('/api/predict', methods=['POST'])
def predict():
    try:
        data = request.json
        
        # Extract input values
        input_features = []
        for feature in FEATURES:
            value = float(data.get(feature, 0))
            input_features.append(value)
        
        # Convert to numpy array and reshape
        input_array = np.array(input_features).reshape(1, -1)
        
        # Scale the input
        if scaler is None:
            return jsonify({'error': 'Model not loaded', 'status': 'error'}), 500
        
        input_scaled = scaler.transform(input_array)
        
        # Make prediction
        prediction = model.predict(input_scaled)[0]
        
        # Determine AQI category
        category = get_aqi_category(prediction)
        
        return jsonify({
            'prediction': round(prediction, 2),
            'category': category,
            'input': dict(zip(FEATURES, input_features)),
            'status': 'success'
        })
    except Exception as e:
        return jsonify({'error': str(e), 'status': 'error'}), 400

def get_aqi_category(aqi_value):
    """Determine AQI category based on value"""
    if aqi_value <= 50:
        return 'Good'
    elif aqi_value <= 100:
        return 'Satisfactory'
    elif aqi_value <= 200:
        return 'Moderately Polluted'
    elif aqi_value <= 300:
        return 'Poor'
    elif aqi_value <= 400:
        return 'Very Poor'
    else:
        return 'Severe'

@app.route('/api/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'model_loaded': model is not None,
        'scaler_loaded': scaler is not None
    })

if __name__ == '__main__':
    app.run(debug=False, host='0.0.0.0', port=5000)
