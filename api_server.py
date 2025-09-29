#!/usr/bin/env python3
"""
JalSetu API Server for Raspberry Pi Integration
Handles data submission from Raspberry Pi sensors and serves the dashboard
"""

import http.server
import socketserver
import json
import os
import datetime
import uuid
from pathlib import Path
from urllib.parse import urlparse, parse_qs
import secrets

# Configuration
HOST = '0.0.0.0'  # Accept connections from any IP (including Raspberry Pi)
PORT = 8081
DATA_FILE = 'assam_dashboard_data.json'

# Generate a secure API key
API_KEY = "jalsetu_2025_secure_api_key_" + secrets.token_hex(16)

class JalSetuAPIHandler(http.server.SimpleHTTPRequestHandler):
    """Custom handler for JalSetu API and static files"""
    
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=os.getcwd(), **kwargs)
    
    def end_headers(self):
        # Add CORS headers
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-API-Key')
        super().end_headers()
    
    def do_OPTIONS(self):
        """Handle preflight CORS requests"""
        self.send_response(200)
        self.end_headers()
    
    def do_POST(self):
        """Handle POST requests from Raspberry Pi"""
        parsed_path = urlparse(self.path)
        
        if parsed_path.path == '/api/data':
            self.handle_sensor_data()
        else:
            self.send_error(404, "API endpoint not found")
    
    def do_GET(self):
        """Handle GET requests"""
        parsed_path = urlparse(self.path)
        
        if parsed_path.path == '/api/status':
            self.handle_status_request()
        elif parsed_path.path == '/api/data':
            self.handle_data_request()
        else:
            # Serve static files
            super().do_GET()
    
    def handle_sensor_data(self):
        """Handle sensor data submission from Raspberry Pi"""
        try:
            # Check API key
            api_key = self.headers.get('X-API-Key') or self.headers.get('Authorization', '').replace('Bearer ', '')
            
            if api_key != API_KEY:
                self.send_error(401, "Invalid API key")
                return
            
            # Read request data
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            sensor_data = json.loads(post_data.decode('utf-8'))
            
            # Validate required fields
            required_fields = ['ph', 'temperature', 'conductivity', 'turbidity']
            for field in required_fields:
                if field not in sensor_data:
                    self.send_error(400, f"Missing required field: {field}")
                    return
            
            # Update data file
            self.update_data_file(sensor_data)
            
            # Send success response
            response = {
                "status": "success",
                "message": "Sensor data received successfully",
                "timestamp": datetime.datetime.now().isoformat(),
                "data_received": sensor_data
            }
            
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps(response, indent=2).encode('utf-8'))
            
            print(f"📊 Received sensor data from Raspberry Pi: pH={sensor_data['ph']}, Temp={sensor_data['temperature']}°C")
            
        except json.JSONDecodeError:
            self.send_error(400, "Invalid JSON data")
        except Exception as e:
            print(f"❌ Error handling sensor data: {e}")
            self.send_error(500, "Internal server error")
    
    def handle_status_request(self):
        """Handle API status requests"""
        status = {
            "status": "online",
            "server": "JalSetu API Server",
            "version": "1.0.0",
            "timestamp": datetime.datetime.now().isoformat(),
            "endpoints": {
                "POST /api/data": "Submit sensor data (requires API key)",
                "GET /api/data": "Get current sensor data",
                "GET /api/status": "Get server status"
            }
        }
        
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.end_headers()
        self.wfile.write(json.dumps(status, indent=2).encode('utf-8'))
    
    def handle_data_request(self):
        """Handle data retrieval requests"""
        try:
            if os.path.exists(DATA_FILE):
                with open(DATA_FILE, 'r') as f:
                    data = json.load(f)
                
                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps(data, indent=2).encode('utf-8'))
            else:
                self.send_error(404, "Data file not found")
        except Exception as e:
            print(f"❌ Error serving data: {e}")
            self.send_error(500, "Internal server error")
    
    def update_data_file(self, new_sensor_data):
        """Update the data file with new sensor readings"""
        try:
            # Load existing data
            if os.path.exists(DATA_FILE):
                with open(DATA_FILE, 'r') as f:
                    data = json.load(f)
            else:
                # Create initial data structure
                data = {
                    "location": "Assam",
                    "last_updated": "",
                    "current_values": {},
                    "disease_predictions": {
                        "current_risk": "Low",
                        "risk_distribution": {"high": 0, "medium": 0, "low": 1}
                    },
                    "time_series": [],
                    "risk_alerts": []
                }
            
            # Update current values
            timestamp = datetime.datetime.now().isoformat()
            data["last_updated"] = timestamp
            data["current_values"] = {
                "ph": float(new_sensor_data["ph"]),
                "temperature": float(new_sensor_data["temperature"]),
                "conductivity": float(new_sensor_data["conductivity"]),
                "turbidity": float(new_sensor_data["turbidity"])
            }
            
            # Add to time series (keep last 24 hours)
            new_entry = {
                "timestamp": timestamp,
                **data["current_values"]
            }
            
            data["time_series"].append(new_entry)
            
            # Keep only last 24 entries (assuming hourly data)
            if len(data["time_series"]) > 24:
                data["time_series"] = data["time_series"][-24:]
            
            # Calculate disease risk
            risk_level = self.calculate_disease_risk(data["current_values"])
            data["disease_predictions"]["current_risk"] = risk_level
            
            # Add risk alert if needed
            if risk_level in ["Medium", "High"]:
                alert = {
                    "id": len(data.get("risk_alerts", [])) + 1,
                    "timestamp": timestamp,
                    "type": "water_quality",
                    "severity": risk_level.lower(),
                    "message": f"Water quality risk level: {risk_level}",
                    "location": "Assam"
                }
                data["risk_alerts"].append(alert)
                
                # Keep only last 10 alerts
                if len(data["risk_alerts"]) > 10:
                    data["risk_alerts"] = data["risk_alerts"][-10:]
            
            # Save updated data
            with open(DATA_FILE, 'w') as f:
                json.dump(data, f, indent=2)
            
            print(f"💾 Data file updated with new sensor readings (Risk: {risk_level})")
            
        except Exception as e:
            print(f"❌ Error updating data file: {e}")
            raise
    
    def calculate_disease_risk(self, sensor_data):
        """Calculate disease risk based on sensor readings"""
        ph = sensor_data["ph"]
        temp = sensor_data["temperature"]
        conductivity = sensor_data["conductivity"]
        turbidity = sensor_data["turbidity"]
        
        risk_score = 0
        
        # pH risk assessment
        if ph < 6.0 or ph > 9.0:
            risk_score += 3
        elif ph < 6.5 or ph > 8.5:
            risk_score += 2
        elif ph < 7.0 or ph > 8.0:
            risk_score += 1
        
        # Temperature risk assessment
        if temp > 30 or temp < 10:
            risk_score += 3
        elif temp > 25 or temp < 15:
            risk_score += 2
        elif temp > 22 or temp < 18:
            risk_score += 1
        
        # Conductivity risk assessment
        if conductivity > 2000:
            risk_score += 3
        elif conductivity > 1000:
            risk_score += 2
        elif conductivity > 500:
            risk_score += 1
        
        # Turbidity risk assessment
        if turbidity > 10:
            risk_score += 3
        elif turbidity > 5:
            risk_score += 2
        elif turbidity > 3:
            risk_score += 1
        
        # Determine risk level
        if risk_score >= 8:
            return "High"
        elif risk_score >= 4:
            return "Medium"
        else:
            return "Low"
    
    def guess_type(self, path):
        """Set correct MIME types for different file types"""
        if path.endswith('.html'):
            return 'text/html'
        elif path.endswith('.css'):
            return 'text/css'
        elif path.endswith('.js'):
            return 'application/javascript'
        elif path.endswith('.json'):
            return 'application/json'
        elif path.endswith('.png'):
            return 'image/png'
        elif path.endswith('.jpg') or path.endswith('.jpeg'):
            return 'image/jpeg'
        elif path.endswith('.svg'):
            return 'image/svg+xml'
        elif path.endswith('.ico'):
            return 'image/x-icon'
        else:
            return 'text/plain'

def main():
    """Main function to start the API server"""
    print("🌊 JalSetu API Server for Raspberry Pi Integration")
    print("=" * 60)
    print(f"🚀 Server running at: http://{HOST}:{PORT}")
    print(f"📁 Serving files from: {os.getcwd()}")
    print("=" * 60)
    print("🔑 API Configuration:")
    print(f"   API Key: {API_KEY}")
    print("=" * 60)
    print("📋 API Endpoints:")
    print(f"   • POST {HOST}:{PORT}/api/data - Submit sensor data")
    print(f"   • GET  {HOST}:{PORT}/api/data - Get current data")
    print(f"   • GET  {HOST}:{PORT}/api/status - Server status")
    print(f"   • GET  {HOST}:{PORT}/index.html - Dashboard")
    print("=" * 60)
    print("📱 Raspberry Pi Configuration:")
    print(f'   API_URL = "http://{HOST}:{PORT}/api/data"')
    print(f'   API_KEY = "{API_KEY}"')
    print("=" * 60)
    print("⌨️  Press Ctrl+C to stop the server")
    print("=" * 60)
    
    try:
        # Create server
        with socketserver.TCPServer((HOST, PORT), JalSetuAPIHandler) as httpd:
            print("🚀 Server started successfully!")
            print("📊 Ready to receive data from Raspberry Pi sensors...")
            httpd.serve_forever()
            
    except KeyboardInterrupt:
        print("\n🛑 Server stopped by user")
        print("👋 Thank you for using JalSetu API Server!")
    except OSError as e:
        if e.errno == 10048:  # Port already in use
            print(f"❌ Error: Port {PORT} is already in use")
            print("Please close any other servers running on this port or change the PORT variable")
        else:
            print(f"❌ Error starting server: {e}")

if __name__ == "__main__":
    main()
