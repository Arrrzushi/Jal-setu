# 🌊 JalSetu - Water Quality Monitoring System

<div align="center">

![JalSetu Logo](https://img.shields.io/badge/JalSetu-Water%20Quality%20Monitoring-blue?style=for-the-badge&logo=water&logoColor=white)

**Intelligent Water Quality Monitoring with Real-time ESP32 Integration**

[![Python](https://img.shields.io/badge/Python-3.9+-green?style=flat&logo=python&logoColor=white)](https://python.org)
[![ESP32](https://img.shields.io/badge/ESP32-Arduino-orange?style=flat&logo=arduino&logoColor=white)](https://espressif.com)
[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)](https://html5.org)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)](https://css3.org)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)](https://javascript.info)

</div>

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                              🌊 JalSetu Water Quality Monitoring System        │
└─────────────────────────────────────────────────────────────────────────────────┘

┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   📱 Mobile     │    │   🌐 Web         │    │   📊 Data       │    │   🔬 Sensors    │
│   Dashboard     │    │   Dashboard      │    │   Storage       │    │   (ESP32)       │
│                 │    │                 │    │                 │    │                 │
│  • Live View    │    │  • Real-time    │    │  • JSON Data    │    │  • pH Sensor    │
│  • Alerts       │    │  • Charts       │    │  • Time Series  │    │  • Temperature  │
│  • Notifications│    │  • Maps         │    │  • Predictions  │    │  • Conductivity │
│                 │    │  • Disease Risk │    │  • Analytics    │    │  • Turbidity    │
└─────────┬───────┘    └─────────┬───────┘    └─────────┬───────┘    └─────────┬───────┘
          │                      │                      │                      │
          │                      │                      │                      │
          └──────────────────────┼──────────────────────┼──────────────────────┘
                                 │                      │
                    ┌─────────────▼──────────────┐    ┌─▼─────────────────────┐
                    │     🐍 Python API Server   │    │   📡 WiFi Network     │
                    │                            │    │                       │
                    │  • REST API Endpoints     │    │  • Mobile Hotspot     │
                    │  • Data Processing        │    │  • Local Network      │
                    │  • Authentication         │    │  • Real-time Comm      │
                    │  • CORS Handling          │    │  • Secure Transmission │
                    │  • File Serving           │    │                       │
                    └────────────────────────────┘    └───────────────────────┘
```

## ✨ Key Features

| Feature | Description | Status |
|---------|-------------|--------|
| 🔄 **Real-time Monitoring** | Live sensor data from ESP32/ESP8266 | ✅ Active |
| 📊 **Interactive Dashboard** | Beautiful charts and data visualization | ✅ Active |
| 🗺️ **Geographic Mapping** | Location-based water quality tracking | ✅ Active |
| 🤖 **AI Disease Prediction** | Machine learning risk assessment | ✅ Active |
| 📱 **Mobile Responsive** | Works on all devices and screen sizes | ✅ Active |
| 🔐 **Secure API** | API key authentication and CORS protection | ✅ Active |
| 🌐 **Live Data Integration** | Real-time ESP32 sensor data streaming | ✅ Active |
| 📈 **Historical Analytics** | Time-series data analysis and trends | ✅ Active |

## 📊 Water Quality Parameters

| Parameter | Range | Description | Health Impact |
|-----------|-------|-------------|---------------|
| 🧪 **pH Level** | 6.5 - 8.5 | Acidity/alkalinity measurement | Affects taste and corrosion |
| 🌡️ **Temperature** | 0°C - 50°C | Water temperature monitoring | Influences bacterial growth |
| ⚡ **Conductivity** | 0 - 2000 μS/cm | Total dissolved solids (TDS) | Indicates mineral content |
| 🌫️ **Turbidity** | 0 - 100 NTU | Water clarity assessment | Affects disinfection efficiency |

## 🚀 Quick Start

### 🎯 **Option 1: Local Development**
```bash
# Clone the repository
git clone https://github.com/Arrrzushi/Jal-setu.git
cd Jal-setu

# Start the API server
python api_server.py

# Open your browser
# Dashboard: http://localhost:8081
# Live Monitoring: http://localhost:8081/live-monitoring.html
```

### 🐳 **Option 2: Docker Deployment**
```bash
# Clone and run with Docker
git clone https://github.com/Arrrzushi/Jal-setu.git
cd Jal-setu
docker-compose up -d

# Access the application
# Dashboard: http://localhost:8081
```

### ☁️ **Option 3: VPS Deployment**
```bash
# On your VPS
git clone https://github.com/Arrrzushi/Jal-setu.git
cd Jal-setu
chmod +x deploy.sh
./deploy.sh

# Access your application
# Dashboard: http://YOUR_SERVER_IP:8081
```

## 🔧 ESP32 Hardware Setup

### 📋 **Required Components**
| Component | Type | Purpose | Connection |
|-----------|------|---------|------------|
| 🎛️ **ESP32 Board** | Microcontroller | Main processing unit | USB to Computer |
| 🧪 **pH Sensor** | Analog | Acidity measurement | GPIO 32 |
| 🌡️ **Temperature Sensor** | Analog | Temperature reading | GPIO 33 |
| ⚡ **TDS Sensor** | Analog | Conductivity measurement | GPIO 34 |
| 🌫️ **Turbidity Sensor** | Analog | Water clarity | GPIO 35 |

### 💻 **Software Configuration**
```cpp
// WiFi Configuration
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

// Server Configuration
const char* api_url = "http://YOUR_SERVER_IP:8081/api/data";
const char* api_key = "YOUR_API_KEY_HERE";

// Sensor Pins
#define PH_SENSOR_PIN 32
#define TEMP_SENSOR_PIN 33
#define TDS_SENSOR_PIN 34
#define TURBIDITY_SENSOR_PIN 35
```

### 📚 **Required Libraries**
- `WiFi` - WiFi connectivity
- `HTTPClient` - HTTP communication
- `ArduinoJson` - JSON data handling
- `WiFiClientSecure` - Secure connections

## 📁 Project Structure

```
jalsetu/
├── 🌐 Frontend/
│   ├── index.html              # Main dashboard interface
│   ├── styles.css              # Responsive CSS styling
│   ├── script.js               # Dashboard JavaScript logic
│   ├── live-monitoring.html    # Real-time monitoring page
│   └── live-monitoring.js      # Live data JavaScript
├── 🐍 Backend/
│   ├── api_server.py           # Python REST API server
│   └── assam_dashboard_data.json # Sample water quality data
├── 🔌 Hardware/
│   └── esp32_hotspot_fix.ino   # ESP32 Arduino code
├── 🚀 Deployment/
│   ├── deploy.sh               # VPS deployment script
│   ├── Dockerfile              # Container configuration
│   ├── docker-compose.yml      # Multi-container setup
│   └── requirements.txt        # Python dependencies
├── 📚 Documentation/
│   ├── README.md               # Project documentation
│   └── DEPLOYMENT.md           # Deployment guide
└── 🔧 Configuration/
    └── .gitignore              # Git ignore rules
```

## 🌐 API Endpoints

| Method | Endpoint | Description | Authentication |
|--------|----------|-------------|----------------|
| `POST` | `/api/data` | Submit sensor data | API Key Required |
| `GET` | `/api/data` | Retrieve current data | Public |
| `GET` | `/api/status` | Server health check | Public |

### 📡 **API Usage Examples**

#### Submit Sensor Data
```bash
curl -X POST http://localhost:8081/api/data \
  -H "Content-Type: application/json" \
  -H "X-API-Key: YOUR_API_KEY" \
  -d '{
    "ph": 7.2,
    "temperature": 25.5,
    "conductivity": 450,
    "turbidity": 2.1,
    "device_id": "esp32_001",
    "location": "Water Source A"
  }'
```

#### Get Current Data
```bash
curl http://localhost:8081/api/data
```

#### Check Server Status
```bash
curl http://localhost:8081/api/status
```

## 🔐 Security Features

| Feature | Description | Implementation |
|---------|-------------|----------------|
| 🔑 **API Key Authentication** | Secure data submission | Random key generation |
| 🌐 **CORS Protection** | Cross-origin request security | Configured headers |
| 🔒 **Input Validation** | Data sanitization | JSON schema validation |
| 🛡️ **Rate Limiting** | Prevent API abuse | Request throttling |

## 🛠️ Troubleshooting

### 🔧 **Common Issues & Solutions**

| Issue | Symptoms | Solution |
|-------|----------|----------|
| **ESP32 Won't Connect** | WiFi connection failed | Check credentials, network availability |
| **Data Not Appearing** | Empty dashboard | Verify API server, check ESP32 logs |
| **API Key Error** | 401 Unauthorized | Update ESP32 with current API key |
| **Server Not Starting** | Port already in use | Change port or kill existing process |

### 📊 **Health Checks**
```bash
# Check server status
curl http://localhost:8081/api/status

# Test data submission
curl -X POST http://localhost:8081/api/data \
  -H "X-API-Key: YOUR_KEY" \
  -H "Content-Type: application/json" \
  -d '{"ph":7.0,"temperature":25}'

# View server logs
tail -f /var/log/jalsetu.log
```

## 🚀 Performance Metrics

| Metric | Value | Description |
|--------|-------|-------------|
| **Response Time** | < 100ms | API endpoint response |
| **Data Update** | 10 seconds | ESP32 sensor interval |
| **Concurrent Users** | 100+ | Dashboard capacity |
| **Data Retention** | 30 days | Historical data storage |

## 📈 Roadmap

- [ ] **Mobile App** - Native iOS/Android applications
- [ ] **Machine Learning** - Advanced disease prediction models
- [ ] **Multi-language** - Internationalization support
- [ ] **Cloud Integration** - AWS/Azure cloud deployment
- [ ] **Advanced Analytics** - Predictive maintenance alerts
- [ ] **IoT Dashboard** - Multiple sensor management

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guidelines](CONTRIBUTING.md) for details.

### 🐛 **Bug Reports**
Found a bug? Please [open an issue](https://github.com/Arrrzushi/Jal-setu/issues) with:
- Detailed description
- Steps to reproduce
- Expected vs actual behavior
- System information

### 💡 **Feature Requests**
Have an idea? We'd love to hear it! Please [create an issue](https://github.com/Arrrzushi/Jal-setu/issues) with:
- Clear feature description
- Use case explanation
- Proposed implementation

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **ESP32 Community** - Hardware and firmware support
- **Python Community** - Backend development tools
- **Web Standards** - Frontend technologies
- **Open Source** - All the amazing libraries we use

## 📞 Support & Contact

| Channel | Link | Response Time |
|---------|------|---------------|
| 🐛 **Issues** | [GitHub Issues](https://github.com/Arrrzushi/Jal-setu/issues) | 24-48 hours |
| 💬 **Discussions** | [GitHub Discussions](https://github.com/Arrrzushi/Jal-setu/discussions) | 1-3 days |
| 📧 **Email** | [Contact Form](mailto:support@jalsetu.com) | 2-5 days |

---

<div align="center">

**🌊 JalSetu** - *Making water quality monitoring accessible and intelligent*

[![Made with ❤️](https://img.shields.io/badge/Made%20with-❤️-red?style=flat)](https://github.com/Arrrzushi/Jal-setu)
[![Open Source](https://img.shields.io/badge/Open%20Source-Yes-green?style=flat)](https://github.com/Arrrzushi/Jal-setu)
[![MIT License](https://img.shields.io/badge/License-MIT-blue?style=flat)](https://opensource.org/licenses/MIT)

*Star ⭐ this repository if you find it helpful!*

</div>