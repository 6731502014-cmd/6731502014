/*
 * ESP32 Gravity Meter Pump Control Firmware
 * 
 * This firmware allows the ESP32 to:
 * 1. Connect to WiFi
 * 2. Receive HTTP requests from the Next.js dashboard
 * 3. Control a pump (or LED) based on received commands
 * 4. Optionally read soil moisture from a sensor
 * 
 * Hardware Required:
 * - ESP32 Board
 * - Relay Module or Pump Driver (for actual pump)
 * - Blue LED + Resistor (for testing)
 * - (Optional) Soil Moisture Sensor (Analog)
 * 
 * Pinout:
 * - GPIO 2: LED/Pump Control Pin (active HIGH)
 * - GPIO 34: Soil Moisture Sensor (Analog input, A0)
 */

#include <WiFi.h>
#include <WebServer.h>
#include <ArduinoJson.h>
#include <PubSubClient.h> // MQTT library

// WiFi credentials
const char* ssid = "_fxme.";
const char* password = "87654321";

// MQTT broker settings (optional, leave blank to skip MQTT)
const char* mqttServer = "broker.hivemq.com"; // Public MQTT broker for testing
const int mqttPort = 1883;
const char* mqttUser = "";     // set if required
const char* mqttPassword = ""; // set if required
const char* topicBase = "gravity-meter"; // base topic used for publish/subscribe

// Pin definitions
const int PUMP_PIN = 2;  // GPIO 2 - controls relay/pump
const int STATUS_LED_PIN = 4;  // GPIO 4 - blue LED for status indication
const int MOISTURE_PIN = 34; // GPIO 34 - reads analog soil moisture sensor

// Create web server on port 80
WebServer server(80);

// MQTT client setup
WiFiClient espClient;
PubSubClient mqttClient(espClient);

// Variables for pump control
bool pumpActive = false;
unsigned long pumpStartTime = 0;
unsigned long pumpDuration = 0;

// Variables for status LED
unsigned long statusLedOnTime = 0;
bool statusLedActive = false;

// Variables for built-in LED (LED_BUILTIN)
unsigned long builtInLedStartTime = 0;
bool builtInLedActive = false;

// Sensor reading
int moistureLevel = 50; // 0-100

void setup() {
  Serial.begin(115200);
  delay(1000);
  
  // Initialize pins
  pinMode(PUMP_PIN, OUTPUT);
  digitalWrite(PUMP_PIN, LOW); // Start with pump OFF
  pinMode(STATUS_LED_PIN, OUTPUT);
  digitalWrite(STATUS_LED_PIN, LOW); // Start with status LED OFF
  pinMode(MOISTURE_PIN, INPUT);
  
  Serial.println("\n\nStarting ESP32 Gravity Meter Control");
  
  // Connect to WiFi
  connectToWiFi();
  
  // Setup HTTP routes
  server.on("/", handleRoot);
  server.on("/status", handleStatus);
  server.on("/pump", handlePump);
  server.on("/moisture", handleMoisture);
  server.begin();
  
  Serial.println("HTTP server started");
  Serial.print("IP address: ");
  Serial.println(WiFi.localIP());

  // MQTT initialization (if broker configured)
  if (strlen(mqttServer) > 0) {
    mqttClient.setServer(mqttServer, mqttPort);
    mqttClient.setCallback(mqttCallback);
    connectMqtt();
  }
}

void loop() {
  // Handle client requests
  server.handleClient();
  
  // MQTT loop and reconnection
  if (mqttClient.connected()) {
    mqttClient.loop();
  } else {
    connectMqtt();
  }
  
  // Turn off status LED after 500ms
  if (statusLedActive && (millis() - statusLedOnTime > 500)) {
    digitalWrite(STATUS_LED_PIN, LOW);
    statusLedActive = false;
  }

  // Turn off built-in LED after 5 seconds
  if (builtInLedActive && (millis() - builtInLedStartTime > 5000)) {
    digitalWrite(LED_BUILTIN, LOW);
    builtInLedActive = false;
  }
  
  // Update moisture reading
  updateMoistureReading();
  
  // Control pump timing
  managePumpTimeout();
  
  // publish moisture periodically over MQTT
  static unsigned long lastPublish = 0;
  if (mqttClient.connected() && millis() - lastPublish > 5000) {
    publishMoisture();
    lastPublish = millis();
  }
  
  delay(10);
}

// ===== WiFi Functions =====
void connectToWiFi() {
  Serial.print("Connecting to WiFi: ");
  Serial.println(ssid);
  
  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, password);
  
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(500);
    Serial.print(".");
    attempts++;
  }
  
  Serial.println();
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("WiFi connected!");
  } else {
    Serial.println("WiFi connection failed!");
  }
}

// ===== HTTP Request Handlers =====
void handleRoot() {
  String html = R"(
    <!DOCTYPE html>
    <html>
    <head>
      <title>ESP32 Gravity Meter</title>
      <style>
        body { font-family: Arial; margin: 20px; background: #f0f0f0; }
        .container { background: white; padding: 20px; border-radius: 8px; max-width: 600px; }
        h1 { color: #333; }
        .info { background: #f9f9f9; padding: 10px; border-radius: 4px; margin: 10px 0; }
        .status { font-weight: bold; }
        .success { color: green; }
        .error { color: red; }
        button { padding: 10px 20px; margin: 5px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer; }
        button:hover { background: #0056b3; }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>🌱 ESP32 Gravity Meter Controller</h1>
        <div class="info">
          <p><strong>Status:</strong> <span class="status success">Online ✓</span></p>
          <p><strong>IP Address:</strong> <span id="ip">${WiFi.localIP()}</span></p>
          <p><strong>Pump:</strong> <span id="pump-status">OFF</span></p>
          <p><strong>Moisture:</strong> <span id="moisture">Loading...</span>%</p>
        </div>
        <div>
          <button onclick="fetch('/pump', {method: 'POST', body: JSON.stringify({action: 'on', duration: 5000})}).then(() => alert('Pump ON'))">Turn ON Pump (5s)</button>
          <button onclick="fetch('/pump', {method: 'POST', body: JSON.stringify({action: 'off'})}).then(() => alert('Pump OFF'))">Turn OFF Pump</button>
        </div>
        <div class="info" style="margin-top: 20px; font-size: 12px;">
          <p><strong>Available endpoints:</strong></p>
          <ul>
            <li>GET /status - Get device status</li>
            <li>GET /moisture - Get moisture reading</li>
            <li>POST /pump - Control pump</li>
          </ul>
        </div>
      </div>
      <script>
        function updateStatus() {
          fetch('/status')
            .then(r => r.json())
            .then(d => {
              document.getElementById('pump-status').textContent = d.pump ? 'ON' : 'OFF';
              document.getElementById('moisture').textContent = d.moisture;
            });
        }
        setInterval(updateStatus, 1000);
        updateStatus();
      </script>
    </body>
    </html>
  )";
  server.send(200, "text/html", html);
}

void handleStatus() {
  // Turn on blue status LED for 500ms to indicate connection check
  digitalWrite(STATUS_LED_PIN, HIGH);
  statusLedActive = true;
  statusLedOnTime = millis();

  // Turn on built-in LED for 5 seconds as additional indicator
  digitalWrite(LED_BUILTIN, HIGH);
  builtInLedActive = true;
  builtInLedStartTime = millis();
  
  DynamicJsonDocument doc(200);
  doc["status"] = "online";
  doc["connected"] = true;
  doc["pump"] = pumpActive;
  doc["moisture"] = moistureLevel;
  doc["uptime"] = millis() / 1000;
  doc["led_status"] = "connection_confirmed";
  
  String response;
  serializeJson(doc, response);
  server.send(200, "application/json", response);
  
  Serial.println("[GET /status] Connection check from dashboard - LEDs ON. Pump: " + String(pumpActive ? "ON" : "OFF") + " Moisture: " + String(moistureLevel) + "%");
}

void handleMoisture() {
  DynamicJsonDocument doc(100);
  doc["moisture"] = moistureLevel;
  doc["raw"] = analogRead(MOISTURE_PIN);
  
  String response;
  serializeJson(doc, response);
  server.send(200, "application/json", response);
}

void handlePump() {
  if (server.method() != HTTP_POST) {
    server.send(405, "application/json", "{\"error\": \"Method not allowed\"}");
    return;
  }
  
  // Parse JSON body
  DynamicJsonDocument doc(200);
  DeserializationError error = deserializeJson(doc, server.arg("plain"));
  
  if (error) {
    server.send(400, "application/json", "{\"error\": \"Invalid JSON\"}");
    return;
  }
  
  String action = doc["action"] | "";
  long duration = doc["duration"] | 5000;
  
  if (action == "on") {
    digitalWrite(PUMP_PIN, HIGH);
    pumpActive = true;
    pumpStartTime = millis();
    pumpDuration = duration;
    
    Serial.println("[POST /pump] PUMP ON for " + String(duration) + "ms");
    Serial.println("WATER BUTTON PRESSED"); // <-- Added line for Serial Monitor feedback
    
    DynamicJsonDocument response(100);
    response["status"] = "success";
    response["action"] = "pump_on";
    response["duration"] = duration;
    
    String jsonResponse;
    serializeJson(response, jsonResponse);
    server.send(200, "application/json", jsonResponse);
    
  } else if (action == "off") {
    digitalWrite(PUMP_PIN, LOW);
    pumpActive = false;
    
    Serial.println("[POST /pump] PUMP OFF");
    
    DynamicJsonDocument response(100);
    response["status"] = "success";
    response["action"] = "pump_off";
    
    String jsonResponse;
    serializeJson(response, jsonResponse);
    server.send(200, "application/json", jsonResponse);
    
  } else {
    server.send(400, "application/json", "{\"error\": \"Invalid action\"}");
  }
}

// ===== Sensor & Control Functions =====
void updateMoistureReading() {
  // Read analog value from soil moisture sensor
  int rawValue = analogRead(MOISTURE_PIN);
  
  // Convert to 0-100 scale (adjust thresholds based on your sensor)
  // Typical values: 0-1023
  // Dry: ~500-700, Wet: ~100-300
  moistureLevel = constrain(map(rawValue, 700, 200, 0, 100), 0, 100);
}

void managePumpTimeout() {
  // Auto-shutoff pump after specified duration
  if (pumpActive && (millis() - pumpStartTime) > pumpDuration) {
    digitalWrite(PUMP_PIN, LOW);
    pumpActive = false;
    Serial.println("[AUTO-OFF] Pump stopped after timeout");
  }
}

// ===== MQTT helper functions =====

void connectMqtt() {
  if (strlen(mqttServer) == 0) return;
  Serial.print("Connecting to MQTT broker ");
  Serial.print(mqttServer);
  Serial.print(":");
  Serial.println(mqttPort);

  while (!mqttClient.connected()) {
    if (mqttClient.connect("ESP32GravityMeter", mqttUser, mqttPassword)) {
      Serial.println("MQTT connected");
      mqttClient.subscribe(String(topicBase) + "/pump");
    } else {
      Serial.print("failed, rc=");
      Serial.print(mqttClient.state());
      Serial.println(" try again in 5 seconds");
      delay(5000);
    }
  }
}

void mqttCallback(char* topic, byte* payload, unsigned int length) {
  String t = String(topic);
  String msg;
  for (unsigned int i = 0; i < length; i++) {
    msg += (char)payload[i];
  }
  Serial.print("MQTT message arrived [");
  Serial.print(t);
  Serial.print("] ");
  Serial.println(msg);

  if (t == String(topicBase) + "/pump") {
    // expect JSON {"action":"on"} or {"action":"off"}
    DynamicJsonDocument doc(100);
    if (deserializeJson(doc, msg) == DeserializationError::Ok) {
      String action = doc["action"] | "";
      if (action == "on") {
        digitalWrite(PUMP_PIN, HIGH);
        pumpActive = true;
        pumpStartTime = millis();
        pumpDuration = doc["duration"] | pumpDuration;
      } else if (action == "off") {
        digitalWrite(PUMP_PIN, LOW);
        pumpActive = false;
      }
    }
  }
}

void publishMoisture() {
  if (!mqttClient.connected()) return;
  DynamicJsonDocument doc(100);
  doc["moisture"] = moistureLevel;
  String payload;
  serializeJson(doc, payload);
  mqttClient.publish(String(topicBase) + "/moisture", payload.c_str());
}
