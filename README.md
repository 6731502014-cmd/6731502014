This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Quick Start

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## 🌱 Gravity Meter Dashboard

A real-time web dashboard that simulates gravity effects based on soil moisture levels. Click the "Water" button to activate a pump on your ESP32, and watch the icon "float"!

### Features
✨ Real-time Moisture Monitoring  
🎨 Gravity Animation (icon falls as soil dries)
💧 Instant Pump Control with ESP32  
🔌 Hardware Integration  
📊 Status Monitoring

## Hardware Setup

### Required
- ESP32 Board
- Relay Module or LED + Resistor
- (Optional) Soil Moisture Sensor

### Pinout (GPIO 2 for pump control)
```
ESP32 GPIO 2 ──[220Ω]──[Blue LED]──[GND]
```

## Installation

### 1. ESP32 Firmware
1. Download Arduino IDE: https://www.arduino.cc/en/software
2. Add ESP32 boards (Preferences → Additional Boards Manager URLs):
   ```
   https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json
   ```
3. Install "ArduinoJson" library
4. **(Optional)** Install the [PubSubClient](https://github.com/knolleary/pubsubclient) MQTT library if you plan to use MQTT.
5. Edit & upload [`esp32_firmware/esp32_gravity_meter.ino`](esp32_firmware/esp32_gravity_meter.ino)
   - set your WiFi credentials
   - if using MQTT, fill in `mqttServer`/`mqttPort` (and credentials if required)
   - verify `topicBase` matches the dashboard configuration (default `gravity-meter`)
   - you can leave `mqttServer` blank to disable MQTT and fall back to HTTP
6. Note the ESP32 IP address (only needed for HTTP mode)

### 2. Web Dashboard  
```bash
# Create .env.local with your ESP32 IP
echo "ESP32_IP=192.168.1.100" > .env.local

npm run dev
```

## API Endpoints

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/esp32/status` | GET | Check ESP32 connection |
| `/api/esp32/pump` | POST | Control pump (on/off) |

**Control pump:**
```bash
curl -X POST http://localhost:3000/api/esp32/pump \
  -H "Content-Type: application/json" \
  -d '{"action":"on","duration":5000}'
```

## MQTT Support

Both the dashboard and the ESP32 firmware can optionally communicate via MQTT. This allows real‑time sensor updates and pump commands through a broker instead
of using the HTTP endpoints. To enable MQTT:

1. **Broker configuration** – set the broker URI in your environment:
   ```bash
   # Add to `.env.local` (frontend/browser use requires `NEXT_PUBLIC_` prefix)
   NEXT_PUBLIC_MQTT_BROKER=ws://broker.hivemq.com:8000/mqtt
   NEXT_PUBLIC_MQTT_TOPIC_BASE=gravity-meter
   MQTT_BROKER=mqtt://broker.hivemq.com:1883        # used by server-side APIs
   MQTT_TOPIC_BASE=gravity-meter
   ```
   You can substitute any public or private broker; the example above uses HiveMQ's public websocket listener.

2. **Frontend** – the React component (`src/components/GravityMeter.tsx`) will automatically connect to `NEXT_PUBLIC_MQTT_BROKER`, subscribe to `<TOPIC_BASE>/moisture`, and publish pump commands to `<TOPIC_BASE>/pump`. It falls back to the existing HTTP API when MQTT isn't configured.

3. **Firmware** – update `esp32_firmware/esp32_gravity_meter.ino`:
   - Install the [PubSubClient](https://arduinojson.org/) (or similar) MQTT library via the Arduino Library Manager.
   - Configure `mqttServer`, `mqttPort`, and optional credentials at the top of the sketch.
   - The sketch publishes moisture readings to `<TOPIC_BASE>/moisture` every few seconds and subscribes to `<TOPIC_BASE>/pump` for on/off commands.
   - The README below includes an annotated firmware example.

4. **Server-side API (optional)** – a new `/api/mqtt/publish` route can be used by other services to send messages through the broker using the `MQTT_BROKER` environment variable.

> **Note:** MQTT support is entirely optional; the HTTP endpoints will continue to work as before and the dashboard will gracefully handle either method.


## Troubleshooting

- **ESP32 not connecting**: Verify WiFi credentials and IP in `.env.local`
- **Pump not responding**: Check GPIO pin connections and relay power
- **Moisture inaccurate**: Calibrate sensor values in firmware

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Hardware**: ESP32 with Arduino

## License

MIT License

---

**Happy watering! 🌱💧**
