/*
  ESP32 Mobile Hotspot Connection Fix
  Specific fixes for mobile hotspot connectivity issues
*/

#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

// WiFi Configuration
const char* ssid = "Aaaaaaaarushi";
const char* password = "00000000";

// Server details
const char* api_url = "http://192.168.96.86:8081/api/data";
const char* api_key = "jalsetu_2025_secure_api_key_0c2b0bbad013e574efd361e759e21bec";

// Sensor pins
#define PH_SENSOR_PIN 32
#define TEMP_SENSOR_PIN 33
#define TDS_SENSOR_PIN 34
#define TURBIDITY_SENSOR_PIN 35

// Timing
unsigned long lastSensorRead = 0;
const unsigned long sensorInterval = 10000;

void setup() {
  Serial.begin(115200);
  delay(2000);
  
  Serial.println("🌊 JalSetu ESP32 - Mobile Hotspot Fix");
  Serial.println("=====================================");
  
  // Initialize pins
  pinMode(PH_SENSOR_PIN, INPUT);
  pinMode(TEMP_SENSOR_PIN, INPUT);
  pinMode(TDS_SENSOR_PIN, INPUT);
  pinMode(TURBIDITY_SENSOR_PIN, INPUT);
  
  // Connect with mobile hotspot fixes
  connectToHotspot();
  
  Serial.println("🚀 ESP32 Client Started");
  Serial.printf("📡 API URL: %s\n", api_url);
}

void loop() {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("❌ WiFi disconnected. Reconnecting...");
    connectToHotspot();
    return;
  }
  
  if (millis() - lastSensorRead >= sensorInterval) {
    Serial.println("\n📊 Reading sensors...");
    
    // Test network connectivity first
    if (!testNetworkConnectivity()) {
      Serial.println("❌ Network test failed. Skipping data send.");
      lastSensorRead = millis();
      return;
    }
    
    float ph = readPhSensor();
    float temperature = readTemperatureSensor();
    float conductivity = readConductivitySensor();
    float turbidity = readTurbiditySensor();
    
    Serial.printf("pH: %.2f | Temp: %.1f°C | Cond: %.1f | Turb: %.1f\n", 
                  ph, temperature, conductivity, turbidity);
    
    bool success = sendSensorData(ph, temperature, conductivity, turbidity);
    
    if (success) {
      Serial.println("✅ Data sent successfully!");
    } else {
      Serial.println("❌ Failed to send data");
    }
    
    lastSensorRead = millis();
  }
  
  delay(1000);
}

// MOBILE HOTSPOT CONNECTION FIX
void connectToHotspot() {
  // Step 1: Disconnect and clear any existing connection
  WiFi.disconnect(true);
  delay(1000);
  
  // Step 2: Set WiFi to station mode explicitly
  WiFi.mode(WIFI_STA);
  delay(500);
  
  // Step 3: Configure for mobile hotspot compatibility
  // Clear any static IP configuration
  WiFi.config(IPAddress(0,0,0,0), IPAddress(0,0,0,0), IPAddress(0,0,0,0));
  
  // Step 4: Set WiFi parameters for better hotspot compatibility
  WiFi.setAutoReconnect(true);
  
  // Step 5: Begin connection with longer timeout
  WiFi.begin(ssid, password);
  Serial.printf("🌐 Connecting to hotspot: %s", ssid);
  
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 60) { // 60 second timeout
    delay(1000);
    Serial.print(".");
    attempts++;
    
    // Print status every 10 attempts
    if (attempts % 10 == 0) {
      Serial.printf("\n[%d/60] Status: ", attempts);
      printWiFiStatus();
      Serial.print("Continuing");
    }
  }
  
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\n✅ Connected to mobile hotspot!");
    Serial.printf("📍 IP Address: %s\n", WiFi.localIP().toString().c_str());
    Serial.printf("📶 Signal: %d dBm\n", WiFi.RSSI());
    Serial.printf("🔒 Security: WPA2\n");
    Serial.printf("📱 Gateway: %s\n", WiFi.gatewayIP().toString().c_str());
    Serial.println("================================");
  } else {
    Serial.println("\n❌ Hotspot connection failed!");
    Serial.println("Troubleshooting steps:");
    Serial.println("1. Check hotspot is ON and broadcasting");
    Serial.println("2. Verify SSID: Aaaaaaaarushi");
    Serial.println("3. Verify password: 00000000");
    Serial.println("4. Make sure hotspot uses 2.4GHz");
    Serial.println("5. Try moving ESP32 closer to phone");
  }
}

void printWiFiStatus() {
  switch(WiFi.status()) {
    case WL_NO_SSID_AVAIL:
      Serial.print("Network not found");
      break;
    case WL_CONNECT_FAILED:
      Serial.print("Connection failed");
      break;
    case WL_CONNECTION_LOST:
      Serial.print("Connection lost");
      break;
    case WL_DISCONNECTED:
      Serial.print("Disconnected");
      break;
    case WL_IDLE_STATUS:
      Serial.print("Idle");
      break;
    default:
      Serial.print("Other");
      break;
  }
}

// Test network connectivity to API server
bool testNetworkConnectivity() {
  HTTPClient http;
  http.setTimeout(5000); // 5 second timeout for test
  
  // Test with a simple GET request to check if server is reachable
  String testUrl = "http://192.168.96.86:8081/api/status";
  bool httpBegin = http.begin(testUrl);
  
  if (!httpBegin) {
    Serial.println("❌ Network test: HTTP begin failed");
    return false;
  }
  
  int httpCode = http.GET();
  http.end();
  
  if (httpCode > 0) {
    Serial.printf("✅ Network test: Server reachable (HTTP %d)\n", httpCode);
    return true;
  } else {
    Serial.printf("❌ Network test: Server unreachable (HTTP %d)\n", httpCode);
    return false;
  }
}

// Sensor functions (simplified)
float readPhSensor() {
  int raw = analogRead(PH_SENSOR_PIN);
  float voltage = raw * (3.3 / 4095.0);
  float ph = 7.0 + ((2.5 - voltage) / 0.18);
  return constrain(ph, 0.0, 14.0);
}

float readTemperatureSensor() {
  int raw = analogRead(TEMP_SENSOR_PIN);
  float voltage = raw * (3.3 / 4095.0);
  float temp = (voltage - 0.5) * 100.0;
  return constrain(temp, -10.0, 60.0);
}

float readConductivitySensor() {
  int raw = analogRead(TDS_SENSOR_PIN);
  float voltage = raw * (3.3 / 4095.0);
  float cond = voltage * 1000.0 * 0.5;
  return constrain(cond, 0.0, 5000.0);
}

float readTurbiditySensor() {
  int raw = analogRead(TURBIDITY_SENSOR_PIN);
  float voltage = raw * (3.3 / 4095.0);
  float turb = (4.5 - voltage) * 2.0;
  return constrain(turb, 0.0, 100.0);
}

bool sendSensorData(float ph, float temperature, float conductivity, float turbidity) {
  // Check WiFi connection first
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("❌ WiFi not connected!");
    return false;
  }
  
  // Print network info for debugging
  Serial.printf("🌐 Network Info:\n");
  Serial.printf("   IP: %s\n", WiFi.localIP().toString().c_str());
  Serial.printf("   Gateway: %s\n", WiFi.gatewayIP().toString().c_str());
  Serial.printf("   DNS: %s\n", WiFi.dnsIP().toString().c_str());
  Serial.printf("   Target: %s\n", api_url);
  
  HTTPClient http;
  
  // Set timeout for mobile hotspot
  http.setTimeout(10000); // 10 second timeout
  http.setConnectTimeout(5000); // 5 second connect timeout
  
  // Begin connection with explicit URL
  bool httpBegin = http.begin(api_url);
  if (!httpBegin) {
    Serial.println("❌ HTTP begin failed!");
    return false;
  }
  
  // Add headers
  http.addHeader("Content-Type", "application/json");
  http.addHeader("X-API-Key", api_key);
  http.addHeader("User-Agent", "ESP32-JalSetu/1.0");
  
  // Create JSON payload
  StaticJsonDocument<200> doc;
  doc["ph"] = round(ph * 100.0) / 100.0;
  doc["temperature"] = round(temperature * 10.0) / 10.0;
  doc["conductivity"] = round(conductivity * 10.0) / 10.0;
  doc["turbidity"] = round(turbidity * 10.0) / 10.0;
  doc["device_id"] = "esp32_hotspot_001";
  doc["location"] = "Mobile Hotspot - ESP32";
  doc["timestamp"] = millis();
  
  String jsonString;
  serializeJson(doc, jsonString);
  
  Serial.printf("📤 Sending: %s\n", jsonString.c_str());
  
  // Send POST request
  int httpCode = http.POST(jsonString);
  
  if (httpCode > 0) {
    String response = http.getString();
    Serial.printf("📥 Response %d: %s\n", httpCode, response.c_str());
    http.end();
    
    if (httpCode == 200) {
      Serial.println("✅ Data sent successfully!");
      return true;
    } else {
      Serial.printf("⚠️ Server returned error: %d\n", httpCode);
      return false;
    }
  } else {
    Serial.printf("❌ HTTP Error: %d\n", httpCode);
    Serial.println("Troubleshooting:");
    Serial.println("1. Check if API server is running on computer");
    Serial.println("2. Verify computer IP address");
    Serial.println("3. Check firewall settings");
    Serial.println("4. Ensure both devices on same network");
    http.end();
    return false;
  }
}
