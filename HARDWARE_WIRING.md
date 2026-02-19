# Hardware Wiring Guide

## Default Pin Configuration

| Component | ESP32 Pin | Purpose |
|-----------|-----------|---------|
| Pump/Relay Control | GPIO 2 | Controls pump relay or LED |
| Moisture Sensor | GPIO 34 (ADC) | Reads soil moisture (analog) |
| 3.3V Power | 3V3 | Powers moisture sensor |
| Ground | GND | Common ground |

## Setup 1: LED Test Configuration (Safest for Testing)

**Use this first to verify everything works before connecting to actual pump!**

### Components
- Blue LED (or any color)
- 220Ω resistor (or 330Ω, 470Ω)
- Jumper wires

### Wiring Diagram
```
                    [220Ω Resistor]
                           |
ESP32 GPIO 2 ──────────────┤
                           |
                        [Blue LED]
                           |
                           |
ESP32 GND  ─────────────────┘
```

### Step-by-Step
1. Connect 220Ω resistor to ESP32 GPIO 2
2. Connect LED positive leg to resistor
3. Connect LED negative leg (short leg) to ESP32 GND
4. Upload firmware
5. Open dashboard and click "Water" - LED should light up!

## Setup 2: Relay Module Configuration

**Use this to control an actual pump or high-power device**

### Components
- 5V Relay Module (or similar)
- Pump (12V DC recommended)
- Power supply for pump (12V)
- Jumper wires

### Wiring Diagram
```
ESP32 GPIO 2  ──────> Relay IN
ESP32 GND     ──────> Relay GND

Relay COM     ──────┐
                    ├──> Pump Positive (Red)
Relay NO      ──────┘

Pump Negative (Black) ──> Power Supply Negative
Power Supply Positive ──> Pump Positive (or Relay COM)
Power Supply Negative ──> Pump Negative (common ground)
```

### Step-by-Step
1. Connect ESP32 GPIO 2 to Relay IN pin
2. Connect ESP32 GND to Relay GND pin
3. Connect pump power through relay contacts
4. Verify relay clicking when dashboard sends command
5. Test with small water container first

## Setup 3: Soil Moisture Sensor (Optional)

### Capacitive Sensor (Recommended)

**Better for long-term use (less corrosion)**

### Components
- Capacitive soil moisture sensor
- Jumper wires

### Wiring Diagram
```
Sensor VCC    ──────> ESP32 3V3
Sensor GND    ──────> ESP32 GND
Sensor SIG    ──────> ESP32 GPIO 34 (ADC)
```

### Calibration
The firmware needs to know your sensor's range:

Edit in `esp32_gravity_meter.ino`:
```cpp
// Dry soil: ~700, Wet soil: ~200 (adjust these values!)
moistureLevel = constrain(map(rawValue, 700, 200, 0, 100), 0, 100);
```

To calibrate:
1. Read raw moisture values in both dry and wet soil
2. Update the 700 (dry) and 200 (wet) values
3. Re-upload firmware

## Troubleshooting

### LED Not Lighting Up
- [ ] Check LED polarity (longer leg = positive)
- [ ] Verify resistor value and connection
- [ ] Test GPIO 2 can output voltage with multimeter
- [ ] Check for loose jumper wires

### Relay Not Clicking
- [ ] Check relay module power (some need 5V)
- [ ] Verify GPIO connection to relay IN
- [ ] Test relay manually with 5V to IN pin
- [ ] Check relay for dust/damage

### Moisture Reading Always Wrong
- [ ] Verify sensor connection to GPIO 34
- [ ] Check sensor is getting 3.3V
- [ ] Calibrate min/max values based on your sensor
- [ ] Test sensor continuity with multimeter

### ESP32 Won't Upload
- [ ] Check USB cable (try different cable)
- [ ] Install CH340 driver (Windows): https://bit.ly/ch340driver
- [ ] Select correct board: esp32 → ESP32 Dev Module
- [ ] Select correct port in Tools → Port

## Safety Precautions

⚠️ **Important Safety Tips:**

1. **Pump Power**: Use appropriate power supply for your pump
   - Small pumps: 5-12V DC regulated
   - Large pumps: Check pump specifications

2. **Water Leaks**: 
   - Test pump in controlled environment first
   - Use small water container before outdoor use
   - Check for leaks in connections

3. **Electrical Safety**:
   - Isolate pump power from low-voltage ESP32 circuits
   - Use proper relay/transistor isolation
   - Never apply AC power directly to ESP32

4. **Moisture Sensor**: 
   - Keep sensor away from water source initially
   - Test in dry soil first, then gradually wet
   - Avoid short-circuiting sensor

5. **Overheating**: 
   - Monitor relay temperature while pump runs
   - Don't run pump continuously for extended periods
   - Add heat sink to relay if needed

## Component Specifications

### Recommended Relay Modules
- JQC-3F (5V)
- SRD-05VDC-SL-C (5V)
- 2-Channel relay for future expansion

### Recommended Pumps
- Water pump: 12V DC, 1-2A, closed circuit
- Submersible: For reservoirs
- Peristaltic: For precise dosing

### Recommended Moisture Sensors
- Capacitive: DFRobot Gravity, more accurate, no corrosion
- Resistive: DHT-AM2302, cheaper, prone to corrosion over time

## Advanced: PWM Pump Control

To vary pump speed instead of just on/off:

```cpp
// Change GPIO to PWM-capable pin (e.g., GPIO 5)
analogWrite(PUMP_PIN, 128);  // 0-255 (0% to 100%)
```

Supported pins: GPIO 2, 4, 5, 12, 13, 14, 15, 25-27

## Next Steps

1. Start with LED test setup
2. Verify dashboard communication
3. Upgrade to relay + pump when confident
4. Add soil moisture sensor for real readings
5. Calibrate sensor for your specific soil type
