#!/usr/bin/env python3
"""
JalSetu Water Quality Monitoring System - Flask App for Render
"""

from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import json
import os
from datetime import datetime
import secrets

# Create Flask app
app = Flask(__name__)
CORS(app)

# Generate API key
API_KEY = "jalsetu_2025_secure_api_key_" + secrets.token_hex(16)

# Data storage
current_data = {
    "location": "Assam",
    "last_updated": datetime.now().isoformat(),
    "current_values": {
        "ph": 7.2,
        "temperature": 25.0,
        "conductivity": 450.0,
        "turbidity": 2.1
    },
    "disease_predictions": {
        "current_risk": "Low",
        "risk_distribution": {
            "high": 0,
            "medium": 2,
            "low": 25
        }
    },
    "time_series": [],
    "risk_alerts": []
}

@app.route('/')
def index():
    """Serve main dashboard"""
    return send_from_directory('.', 'index.html')

@app.route('/live-monitoring.html')
def live_monitoring():
    """Serve live monitoring page"""
    return send_from_directory('.', 'live-monitoring.html')

@app.route('/<path:filename>')
def serve_static(filename):
    """Serve static files"""
    return send_from_directory('.', filename)

@app.route('/api/data', methods=['POST'])
def post_data():
    """Handle sensor data submission"""
    try:
        # Check API key
        api_key = request.headers.get('X-API-Key')
        if api_key != API_KEY:
            return jsonify({"error": "Invalid API key"}), 401
        
        data = request.get_json()
        if not data:
            return jsonify({"error": "No data provided"}), 400
        
        # Update current data
        current_data["last_updated"] = datetime.now().isoformat()
        current_data["current_values"] = {
            "ph": data.get("ph", current_data["current_values"]["ph"]),
            "temperature": data.get("temperature", current_data["current_values"]["temperature"]),
            "conductivity": data.get("conductivity", current_data["current_values"]["conductivity"]),
            "turbidity": data.get("turbidity", current_data["current_values"]["turbidity"])
        }
        
        # Add to time series
        current_data["time_series"].append({
            "timestamp": datetime.now().isoformat(),
            "ph": data.get("ph", 0),
            "temperature": data.get("temperature", 0),
            "conductivity": data.get("conductivity", 0),
            "turbidity": data.get("turbidity", 0)
        })
        
        # Keep only last 100 entries
        if len(current_data["time_series"]) > 100:
            current_data["time_series"] = current_data["time_series"][-100:]
        
        return jsonify({"status": "success", "message": "Data received"}), 200
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/data', methods=['GET'])
def get_data():
    """Get current sensor data"""
    return jsonify(current_data)

@app.route('/api/status', methods=['GET'])
def get_status():
    """Get server status"""
    return jsonify({
        "status": "running",
        "api_key": API_KEY,
        "timestamp": datetime.now().isoformat()
    })

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8081))
    app.run(host="0.0.0.0", port=port, debug=False)
