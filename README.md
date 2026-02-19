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
4. Edit & upload [`esp32_firmware/esp32_gravity_meter.ino`](esp32_firmware/esp32_gravity_meter.ino)
5. Update WiFi SSID/password in code
6. Note the ESP32 IP address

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
