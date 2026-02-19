# 📚 Documentation Index

Welcome to the Gravity Meter Dashboard! This document guides you through all available documentation.

## 🚀 Getting Started

### For First-Time Users
Start here! This is the fastest way to get up and running:

1. **[QUICK_START.md](QUICK_START.md)** ⭐ START HERE
   - 5-minute setup guide
   - Step-by-step instructions
   - Common troubleshooting
   - Perfect for beginners

### For Complete Setup
After quick start, read these for detailed information:

2. **[README.md](README.md)** 📖 MAIN GUIDE
   - Project overview
   - Features and tech stack
   - Installation instructions
   - API endpoints
   - Troubleshooting

## 🔧 Hardware & Configuration

3. **[HARDWARE_WIRING.md](HARDWARE_WIRING.md)** 🔌 WIRING GUIDE
   - Pin configuration
   - LED test setup (safest for testing)
   - Relay module setup
   - Soil moisture sensor setup
   - Component specifications
   - Safety precautions
   - **Start with LED setup, then upgrade to pump!**

4. **[ESP32_IP_SETUP.md](ESP32_IP_SETUP.md)** 🌐 IP CONFIGURATION
   - How to find your ESP32 IP address
   - 3 different methods to locate it
   - Static IP setup (advanced)
   - Connection testing
   - Troubleshooting IP issues

5. **[.env.local.example](.env.local.example)** ⚙️ CONFIGURATION TEMPLATE
   - Copy this to `.env.local`
   - Replace IP address with your ESP32 IP
   - Required for the dashboard to work

## 🏗️ Architecture & Development

6. **[ARCHITECTURE.md](ARCHITECTURE.md)** 📐 SYSTEM DESIGN
   - System overview diagram
   - Communication flow
   - Component breakdown
   - Request/response formats
   - Data flow and timing
   - Performance metrics
   - For understanding how it all works

7. **[DEVELOPMENT.md](DEVELOPMENT.md)** 💻 CUSTOMIZATION GUIDE
   - IDE setup recommendations
   - How to customize UI/colors
   - How to change animation speed
   - API customization
   - ESP32 firmware modifications
   - Testing and debugging
   - Performance optimization

## 📁 Project Structure

```
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── esp32/              # API routes for ESP32 communication
│   │   │       ├── status/route.ts # Check ESP32 status
│   │   │       └── pump/route.ts   # Control pump
│   │   ├── page.tsx                # Main dashboard page
│   │   └── layout.tsx
│   ├── components/
│   │   └── GravityMeter.tsx        # Main gravity meter component
│   └── globals.css
├── esp32_firmware/
│   └── esp32_gravity_meter.ino     # Arduino code for ESP32
├── .env.local.example
├── .env.local                      # ⚠️ Create this from .env.local.example
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.ts
└── README.md
```

## 🚀 Quick Reference

### Setup Summary
1. Read [QUICK_START.md](QUICK_START.md)
2. Set up ESP32 with Arduino IDE (see [QUICK_START.md](QUICK_START.md))
3. Find ESP32 IP (see [ESP32_IP_SETUP.md](ESP32_IP_SETUP.md))
4. Create `.env.local` from `.env.local.example`
5. Run `npm run dev`
6. Open http://localhost:3000
7. Test with LED first (see [HARDWARE_WIRING.md](HARDWARE_WIRING.md))

### File Reference
| File | Purpose |
|------|---------|
| `src/components/GravityMeter.tsx` | Main dashboard UI component |
| `src/app/api/esp32/status/route.ts` | Status endpoint |
| `src/app/api/esp32/pump/route.ts` | Pump control endpoint |
| `esp32_firmware/esp32_gravity_meter.ino` | ESP32 Arduino code |
| `.env.local` | Configuration (YOUR ESP32 IP HERE) |

## 🆘 Troubleshooting Quick Links

**ESP32 Issues**: [ESP32_IP_SETUP.md → Troubleshooting](ESP32_IP_SETUP.md#troubleshooting-ip-issues)

**Hardware Issues**: [HARDWARE_WIRING.md → Troubleshooting](HARDWARE_WIRING.md#troubleshooting)

**Development Issues**: [DEVELOPMENT.md → Troubleshooting](DEVELOPMENT.md#troubleshooting-development)

**General Issues**: [README.md → Troubleshooting](README.md#troubleshooting)

## 🎯 Next Steps After Setup

### Phase 1: Test (LED)
- [ ] ESP32 WiFi connected (check Serial Monitor)
- [ ] Dashboard loads at http://localhost:3000
- [ ] "Check ESP32" button shows Connected ✓
- [ ] LED lights up when you click Water button
- [ ] Moisture bar increases smoothly

### Phase 2: Upgrade (Real Hardware)
- [ ] Wire relay module to GPIO 2
- [ ] Connect pump to relay
- [ ] Test pump activation
- [ ] Verify water flow

### Phase 3: Enhance (Sensors)
- [ ] Connect soil moisture sensor to GPIO 34
- [ ] Calibrate sensor readings in firmware
- [ ] See real moisture levels in dashboard
- [ ] Automatic watering based on soil dryness

### Phase 4: Advanced (Optional)
- [ ] Schedule automatic watering
- [ ] Add mobile app
- [ ] Cloud data logging
- [ ] Moisture history graphs
- [ ] Push notifications

## 🔗 External Resources

- **Arduino IDE**: https://www.arduino.cc/en/software
- **Node.js**: https://nodejs.org
- **Next.js Docs**: https://nextjs.org/docs
- **ESP32 Arduino Guide**: https://docs.espressif.com/projects/arduino-esp32
- **ArduinoJson Library**: https://arduinojson.org/

## 📞 Help & Support

### Can't Find Something?
1. Use Ctrl+F to search documentation
2. Check the troubleshooting sections
3. Look at [QUICK_START.md](QUICK_START.md) again
4. Verify your `.env.local` configuration

### Common Errors
| Error | See |
|-------|-----|
| "ESP32 not found in port" | [QUICK_START.md](QUICK_START.md#esp32-not-found-in-tools--port) |
| "Connection refused" | [ESP32_IP_SETUP.md](ESP32_IP_SETUP.md) |
| LED not lighting | [HARDWARE_WIRING.md](HARDWARE_WIRING.md#led-not-lighting-up) |
| Dashboard won't load | [QUICK_START.md](QUICK_START.md#check-esp32-returns-error) |
| Pump not responding | [HARDWARE_WIRING.md](HARDWARE_WIRING.md#relay-not-clicking) |

## 📝 Documentation Status

| Document | Status | Difficulty |
|----------|--------|-----------|
| QUICK_START.md | ✅ Complete | Beginner |
| README.md | ✅ Complete | Intermediate |
| HARDWARE_WIRING.md | ✅ Complete | Intermediate |
| ESP32_IP_SETUP.md | ✅ Complete | Beginner |
| ARCHITECTURE.md | ✅ Complete | Advanced |
| DEVELOPMENT.md | ✅ Complete | Advanced |
| .env.local.example | ✅ Complete | Beginner |

## 🎉 Success Indicators

You've successfully set up the project when:

✅ `npm run dev` runs without errors  
✅ Dashboard loads at http://localhost:3000  
✅ "Check ESP32" shows "Connected ✓"  
✅ Clicking "Water" makes LED light up (or pump activate)  
✅ Moisture bar changes smoothly  
✅ Animation is smooth and responsive  

## 📊 System Requirements

### Minimum
- ESP32 Board
- Node.js 18+
- Arduino IDE
- 100MB free disk space

### Recommended
- Newer ESP32 (ESP32-S3, ESP32-C3 possible but untested)
- Desktop/laptop with 4GB+ RAM
- 500MB free disk space
- Local 2.4GHz WiFi network

---

## 🌱 You're All Set!

Start with [QUICK_START.md](QUICK_START.md) and you'll be up and running in minutes!

**Questions?** Check the relevant guide above or re-read the troubleshooting section.

**Happy growing! 🌱💧**
