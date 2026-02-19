# System Architecture

## Overview

The Gravity Meter system consists of three main components:

```
┌─────────────────────────────────────────────────────────────┐
│                    Browser Dashboard                         │
│                   (Next.js React App)                        │
│  - Gravity Meter Animation                                   │
│  - Water Button                                              │
│  - Moisture Display                                          │
└────────────────┬────────────────────────────────────────────┘
                 │ HTTP/JSON
                 │
┌────────────────▼────────────────────────────────────────────┐
│              Next.js Backend (API Routes)                    │
│  - /api/esp32/status  (check connection)                     │
│  - /api/esp32/pump    (control pump)                         │
│  - Environment proxy to ESP32                                │
└────────────────┬────────────────────────────────────────────┘
                 │ WiFi/HTTP
                 │
┌────────────────▼────────────────────────────────────────────┐
│                    ESP32 Microcontroller                      │
│  - WiFi connection                                           │
│  - GPIO 2: Pump/Relay control                                │
│  - GPIO 34: Moisture sensor reading                          │
│  - Built-in web server on port 80                            │
└──────────────────────────────────────────────────────────────┘
```

## Communication Flow

### 1. Check ESP32 Status
```
Browser (GET /api/esp32/status)
    ↓
Next.js API Route
    ↓ (forwards to ESP32)
ESP32 (GET /status)
    ↓ (returns JSON)
ESP32 sends: { status: "online", pump: false, moisture: 65 }
    ↓
Next.js API Route (formats response)
    ↓
Browser displays "Connected ✓"
```

### 2. Turn On Pump (Water Button Click)
```
Browser (POST /api/esp32/pump with {action: "on", duration: 5000})
    ↓
Next.js API Route
    ↓ (forwards to ESP32)
ESP32 (POST /pump with JSON body)
    ↓
ESP32 activates GPIO 2 (HIGH)
    ↓
Relay activates → Pump starts
    ↓
ESP32 sets timer for 5 seconds
    ↓
ESP32 auto-deactivates GPIO 2 (LOW)
    ↓
ESP32 sends success response
    ↓
Dashboard shows animation, moisture increases
```

## Data Flow: Moisture Reading

### Real-Time Updates
```
ESP32 sensor loop:
  - Every 500ms: read GPIO 34 (analog)
  - Convert 0-1023 to 0-100%
  - Update internal variable

Browser polling:
  - Every 1000ms: GET /api/esp32/status
  - Receive moisture level
  - Update animation accordingly
```

## Component Breakdown

### Frontend (React Component)
**File**: `src/components/GravityMeter.tsx`

```typescript
State:
  - moisture (0-100): Current soil moisture percentage
  - pumpActive (bool): Is pump currently running
  - espConnected (bool): Is ESP32 reachable
  
Functions:
  - handleWaterClick(): POST request to pump endpoint
  - checkEspConnection(): GET request to status endpoint
  - useEffect hooks: Auto-decrease moisture, polling status
  
Rendering:
  - Animated icon position based on moisture
  - Color/emoji changes based on moisture level
  - Water level bar visualization
```

### Backend (Next.js API Routes)

**File**: `src/app/api/esp32/status/route.ts`
```typescript
GET request handler:
  - Fetch ESP32_IP/status via HTTP
  - Timeout: 5 seconds
  - Return status or error
```

**File**: `src/app/api/esp32/pump/route.ts`
```typescript
POST request handler:
  - Parse JSON body {action, duration}
  - Fetch ESP32_IP/pump via HTTP
  - Send pump command
  - Return response
```

### ESP32 Firmware
**File**: `esp32_firmware/esp32_gravity_meter.ino`

```cpp
Setup:
  - WiFi connection
  - GPIO initialization
  - Web server setup

Main Loop:
  - Handle HTTP requests
  - Update moisture readings
  - Manage pump auto-shutoff timer

Endpoints:
  - GET /          (Control panel HTML)
  - GET /status    (JSON: pump status, moisture level)
  - GET /moisture  (JSON: raw sensor values)
  - POST /pump     (Control pump on/off with duration)
```

## Environment Configuration

### How It Works
```
.env.local (Next.js reads at build time):
  ESP32_IP=192.168.1.100
  ESP32_PORT=80
  
At Runtime:
  API routes use: process.env.ESP32_IP
  Construct URLs: http://{ESP32_IP}:{ESP32_PORT}/endpoint
```

### Why This Approach
- No hardcoding of IP addresses
- Easy to change IP without code changes
- Supports different network environments
- Secure (don't commit to git)

## Request/Response Formats

### Status Endpoint
```
REQUEST:
GET http://192.168.1.100/status

RESPONSE:
{
  "status": "online",
  "pump": false,
  "moisture": 65,
  "uptime": 12345
}
```

### Pump Control Endpoint
```
REQUEST:
POST http://192.168.1.100/pump
Content-Type: application/json

{
  "action": "on",      // or "off"
  "duration": 5000     // milliseconds (optional)
}

RESPONSE:
{
  "status": "success",
  "action": "pump_on",
  "duration": 5000
}
```

## Timing & Events

### Dashboard Update Cycles
```
Every 500ms:
  - Update moisture (simulate or from real sensor)
  - Recalculate gravity animation
  - Redraw UI

Every 1000ms:
  - Poll GET /api/esp32/status
  - Update ESP32 connection status
  - Get real moisture reading (if sensor connected)

On Button Click:
  - Send POST /api/esp32/pump
  - Update pumpActive state
  - Set 5-second auto-off timer
```

### ESP32 Timing
```
Every 10ms loop:
  - Handle incoming HTTP requests
  - Check if pump needs auto-shutoff
  - Update sensor readings

Sensor Reading:
  - Every update cycle: read ADC
  - Convert analog to percentage
  - Handle moisture changes

Pump Control:
  - On command: digitalWrite(GPIO2, HIGH)
  - Start timer: pumpStartTime = millis()
  - At timeout: digitalWrite(GPIO2, LOW)
  - Auto-off: max 5 seconds (configurable)
```

## Error Handling

### Network Errors
```
Browser → API Route → ESP32
         └─> Timeout (5s) → Error response
              └─> ESP32 unreachable → 500 error
```

### Graceful Degradation
- Dashboard works even if ESP32 disconnects
- Moisture animation continues (simulation)
- UI shows "Disconnected" status
- Attempts to reconnect on each check

## Security Considerations

### Current Implementation
- Local network only (no internet exposure)
- HTTP (not HTTPS) - fine for local only
- No authentication required
- Basic input validation

### Production Recommendations
- Add authentication token
- Use HTTPS/TLS encryption
- Implement rate limiting
- Add input validation
- Use MQTT instead of HTTP for IoT
- Firewall ESP32 access

## Scalability Features

### Future Enhancements
```
Multi-device support:
  - Array of ESP32s
  - Database for sensor history
  - User accounts

Real-time updates:
  - WebSocket instead of polling
  - Server-Sent Events (SSE)
  - MQTT broker integration

Advanced analytics:
  - Moisture trend tracking
  - Watering schedule optimization
  - Historical data storage
  - API for mobile apps
```

## Debugging

### Network Debugging
```bash
# Check ESP32 is reachable
ping 192.168.1.100

# Test HTTP endpoint
curl http://192.168.1.100/status

# Test pump control
curl -X POST http://192.168.1.100/pump \
  -H "Content-Type: application/json" \
  -d '{"action":"on"}'
```

### Browser Console Debugging
```javascript
// Check API response
fetch('/api/esp32/status').then(r => r.json()).then(console.log)

// Check environment
console.log(process.env.ESP32_IP)
```

### ESP32 Serial Monitor
```
115200 baud shows:
- WiFi connection status
- Incoming requests
- Pump activation/deactivation
- Sensor readings
- Errors
```

## Performance Metrics

| Metric | Value | Notes |
|--------|-------|-------|
| Dashboard load | < 500ms | Next.js optimized |
| API response | 50-200ms | Local network |
| Pump response | < 100ms | GPIO fast |
| Animation frame | 60fps | Smooth |
| Poll interval | 1000ms | Reduces network load |
| Update smoothness | 500ms | Balance vs performance |

---

**This architecture ensures reliable, real-time control with a responsive user interface!**
