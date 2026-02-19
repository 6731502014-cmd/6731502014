# 🚀 Quick Start Guide

## 5-Minute Setup

### Prerequisites
- Node.js 18+ (`node --version`)
- Arduino IDE
- ESP32 board
- USB cable for ESP32

### Step 1: ESP32 Setup (One-Time)

1. **Install Arduino IDE**
   - Download: https://www.arduino.cc/en/software
   - Install and launch

2. **Add ESP32 Support**
   - File → Preferences
   - Add to "Additional Boards Manager URLs":
     ```
     https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json
     ```
   - Click OK

3. **Install Libraries**
   - Sketch → Include Library → Manage Libraries
   - Search: `ArduinoJson`
   - Click "Install"

4. **Upload Firmware**
   - Open: `esp32_firmware/esp32_gravity_meter.ino` in Arduino IDE
   - Edit lines with your WiFi info:
     ```cpp
     const char* ssid = "YOUR_WIFI_NAME";
     const char* password = "YOUR_WIFI_PASSWORD";
     ```
   - Tools → Board → esp32 → ESP32 Dev Module
   - Tools → Port → (select your ESP32's port)
   - Click Upload ⬆️
   
5. **Find ESP32 IP**
   - After upload, open Tools → Serial Monitor (115200 baud)
   - You'll see:
     ```
     WiFi connected!
     IP address: 192.168.1.100
     ```
   - **Note this IP address!** (yours might be different)

### Step 2: Dashboard Setup

1. **Configure IP**
   ```powershell
   # In PowerShell, from project folder:
   echo "ESP32_IP=192.168.1.100" | Out-File .env.local
   ```
   Replace `192.168.1.100` with your ESP32 IP from Step 5

2. **Start Server**
   ```powershell
   npm run dev
   ```

3. **Open Dashboard**
   - Visit: http://localhost:3000
   - Click "🔄 Check ESP32" button
   - Should show "Connected" ✓

### Step 3: Test It!

1. **Wire LED** (Testing first is safer)
   ```
   ESP32 GPIO 2 ──[220Ω]──[LED]──[GND]
   ```

2. **Test Control**
   - Dashboard should show the "Gravity Meter"
   - Click "💧 Water" button
   - LED should light up!
   - Soil moisture bar should increase

3. **Success!** 🎉

## Common First-Time Issues

### "ESP32 not found in Tools → Port"
- Check USB cable
- Try different USB port on computer
- Install CH340 driver: https://bit.ly/ch340driver

### "WiFi connected!" but IP is 0.0.0.0
- Wrong WiFi password
- WiFi network not available
- Check 2.4GHz network (5GHz not supported)

### "Check ESP32" returns error
- Wrong IP in `.env.local`
- ESP32 and computer not on same WiFi network
- Firewall blocking connections
- ESP32 powered off

### WebSocket/Connection Refused
- Verify IP address is correct
- Ping ESP32: `ping 192.168.1.100`
- Try restarting both ESP32 and computer

## Next: Add Real Hardware

Once LED test works, you can:

1. **Add Pump**
   - Follow [HARDWARE_WIRING.md](HARDWARE_WIRING.md)
   - Replace LED with relay module
   - Connect pump to relay

2. **Add Soil Moisture Sensor**
   - Connect to GPIO 34
   - Calibrate in firmware
   - Real readings now show in dashboard

3. **Advanced**
   - Scheduled watering
   - Moisture alerts
   - Data logging
   - Mobile app integration

## Detailed Guides

- Complete setup: [README.md](README.md)
- Hardware wiring: [HARDWARE_WIRING.md](HARDWARE_WIRING.md)
- ESP32 IP help: [ESP32_IP_SETUP.md](ESP32_IP_SETUP.md)

## Need Help?

1. Check the troubleshooting section in [HARDWARE_WIRING.md](HARDWARE_WIRING.md)
2. Review Serial Monitor output on ESP32
3. Verify network connectivity with `ping`
4. Check `.env.local` has correct IP

## Tools You'll Need

| Item | Where |
|------|-------|
| Arduino IDE | https://www.arduino.cc |
| Node.js | https://nodejs.org |
| USB Cable | Any USB-A to Micro USB |

## Safety Reminder ⚠️

- Use proper powered relay for pump (don't drive pump directly from GPIO!)
- Test with LED first, pump second
- Keep water away from electronics
- Check pump power requirements before connecting

---

**You're all set! Happy growing! 🌱💧**
