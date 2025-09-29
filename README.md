# JalSetu - Water Quality Monitoring System

A comprehensive water quality monitoring system with real-time data visualization and ESP32 integration.

## 🌊 Features

- **Real-time Dashboard**: Interactive water quality monitoring dashboard
- **Live Data Integration**: ESP32/ESP8266 sensor data integration
- **Data Visualization**: Charts and maps for water quality metrics
- **Disease Prediction**: AI-powered waterborne disease risk assessment
- **Mobile Responsive**: Works on all devices

## 📊 Water Quality Parameters

- **pH Level**: Acidity/alkalinity measurement
- **Temperature**: Water temperature monitoring
- **Conductivity**: Total dissolved solids (TDS) measurement
- **Turbidity**: Water clarity assessment

## 🚀 Quick Start

### 1. Start the API Server
```bash
python api_server.py
```

### 2. Open the Dashboard
Navigate to: `http://localhost:8081`

### 3. Live Monitoring
Click the "Live Pi" button in the header to open real-time monitoring.

## 🔧 ESP32 Setup

### Hardware Requirements
- ESP32 or ESP8266 board
- pH sensor (analog)
- Temperature sensor (analog)
- TDS sensor (analog)
- Turbidity sensor (analog)

### Software Setup
1. Install Arduino IDE
2. Install ESP32 board package
3. Install required libraries:
   - WiFi
   - HTTPClient
   - ArduinoJson
4. Upload `esp32_hotspot_fix.ino` to your ESP32

### Configuration
Update the following in `esp32_hotspot_fix.ino`:
```cpp
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";
const char* api_url = "http://YOUR_SERVER_IP:8081/api/data";
```

## 📁 Project Structure

```
jalsetu/
├── index.html              # Main dashboard
├── styles.css              # Main stylesheet
├── script.js               # Main JavaScript
├── live-monitoring.html    # Live monitoring page
├── live-monitoring.js      # Live monitoring JavaScript
├── api_server.py           # Python API server
├── assam_dashboard_data.json # Sample data
├── esp32_hotspot_fix.ino   # ESP32 code
└── README.md               # This file
```

## 🌐 API Endpoints

- `POST /api/data` - Submit sensor data
- `GET /api/data` - Get current data
- `GET /api/status` - Server status

## 🔑 API Authentication

The system uses API key authentication. The API key is generated automatically when the server starts.

## 📱 Mobile Hotspot Setup

For mobile hotspot connectivity:
1. Ensure your computer is connected to the same hotspot
2. Update the API URL with your computer's IP address
3. Make sure the API server is running on `0.0.0.0:8081`

## 🛠️ Troubleshooting

### ESP32 Connection Issues
- Verify WiFi credentials
- Check if the API server is running
- Ensure both devices are on the same network
- Check the API key matches the server

### Data Not Appearing
- Verify ESP32 is sending data successfully
- Check the live monitoring page URL
- Ensure the API server is accessible

## 📄 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📞 Support

For support and questions, please open an issue on GitHub.

---

**JalSetu** - Making water quality monitoring accessible and intelligent.