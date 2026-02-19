# Development & Customization Guide

## IDE Setup

### Visual Studio Code Extensions (Recommended)
Install these extensions for better development experience:

1. **ES7+ React/Redux/React-Native snippets**
   - Extension ID: `dsznajder.es7-react-js-snippets`
   - Adds React snippets and auto-completion

2. **TypeScript Vue Plugin**
   - Extension ID: `Vue.volar`
   - Better TypeScript support (if you add Vue components)

3. **Rest Client**
   - Extension ID: `humao.rest-client`
   - Test API endpoints directly in VS Code

4. **Arduino**
   - Extension ID: `vsciot-vscode.vscode-arduino`
   - Arduino support if you want to edit ESP32 code in VS Code

### VS Code Settings
Create `.vscode/settings.json`:

```json
{
  "editor.defaultFormatter": "prettier.prettier",
  "editor.formatOnSave": true,
  "[typescript]": {
    "editor.defaultFormatter": "prettier.prettier"
  },
  "[json]": {
    "editor.defaultFormatter": "prettier.prettier"
  }
}
```

## Customization Guide

### 1. Change Moisture Update Speed

**Current**: Updates every 500ms  
**File**: `src/components/GravityMeter.tsx`

```typescript
// Faster updates (more responsive, more battery drain)
}, 250);  // updates every 250ms

// Slower updates (less responsive, saves battery)
}, 1000); // updates every 1 second
```

### 2. Change Water Duration

**Current**: 5 seconds  
**File**: `src/components/GravityMeter.tsx`

```typescript
duration: 5000  // Change this value in milliseconds
// duration: 10000 = 10 seconds
// duration: 2000 = 2 seconds
```

### 3. Adjust Gravity Fall Speed

The fall distance represents the distance icon travels:

```typescript
// File: src/components/GravityMeter.tsx

// Slower fall (shorter distance)
const gravity = ((100 - moisture) / 100) * 200;  // 0-200px

// Faster fall (longer distance)
const gravity = ((100 - moisture) / 100) * 400;  // 0-400px

// Instant fall (no animation effect)
const gravity = ((100 - moisture) / 100) * 500;
```

### 4. Change Moisture Simulation Rate

When pump is OFF, moisture decreases automatically:

```typescript
// File: src/components/GravityMeter.tsx

// Faster drying (-0.5% per interval instead of -0.2%)
return Math.max(prev - 0.5, 0);

// Slower drying (-0.1% per interval)
return Math.max(prev - 0.1, 0);
```

When pump is ON, moisture increases:

```typescript
// Faster watering (+2% per interval instead of +1%)
return Math.min(prev + 2, 100);
```

### 5. Change Color Scheme

**File**: `src/components/GravityMeter.tsx`

```typescript
// Current colors - modify the className values:
// bg-blue-50 → bg-green-50 (background)
// bg-blue-500 → bg-green-500 (button)
// from-blue-50 to-blue-100 → from-green-50 to-green-100 (gradient)
// from-sky-200 to-sky-100 → custom colors

// Complete theme change for green theme:
// Replace all `blue` with `green`
// Replace all `sky` with `lime`
```

### 6. Add Custom Status Messages

```typescript
// File: src/components/GravityMeter.tsx
// Current condition example:

{pumpActive ? (
  <span className="text-green-600 animate-bounce">
    💨 Pump Running - Watering...
  </span>
) : moisture > 70 ? (
  <span className="text-green-600">✓ Soil is well hydrated</span>
) : moisture > 40 ? (
  <span className="text-yellow-600">⚠ Soil is getting dry</span>
) : (
  <span className="text-red-600">🔴 Soil is very dry!</span>
)}

// Add custom message:
{pumpActive ? (
  <span className="text-green-600 animate-bounce">
    💨 Pump Running - Watering...
  </span>
) : moisture > 85 ? (
  <span className="text-green-600">✓ Perfect! Keep it this way</span>
) : moisture > 70 ? (
  <span className="text-green-600">✓ Soil is well hydrated</span>
  // ... add more conditions
)}
```

### 7. Change ESP32 Poll Interval

How often dashboard checks ESP32:

```typescript
// File: src/components/GravityMeter.tsx

// Current: 1000ms (1 second)
// Faster polling (more responsive, more network load):
}, 500);  // Check every 500ms

// Slower polling (less responsive, less network load):
}, 2000); // Check every 2 seconds
```

### 8. Add Custom Icons/Emojis

```typescript
// File: src/components/GravityMeter.tsx

// Current moisture icon:
{moisture > 70 ? '🌊' : moisture > 40 ? '💧' : '☔'}

// Custom set:
{moisture > 90 ? '⚠️ FLOOD' : 
 moisture > 70 ? '🌊' : 
 moisture > 50 ? '💧' : 
 moisture > 30 ? '💧' : 
 '🏜️ DESERT'}
```

## API Customization

### Add New API Endpoint

**Example**: Get sensor history

1. Create new route file:
   ```
   src/app/api/esp32/history/route.ts
   ```

2. Add handler:
   ```typescript
   export async function GET() {
     const response = await fetch(`http://${ESP32_IP}:${ESP32_PORT}/history`);
     return NextResponse.json(await response.json());
   }
   ```

3. Call from dashboard:
   ```typescript
   fetch('/api/esp32/history').then(r => r.json())
   ```

### Modify Timeout Duration

```typescript
// File: src/app/api/esp32/status/route.ts
// Current: 5000ms (5 seconds)

// Shorter timeout:
signal: AbortSignal.timeout(2000),  // 2 seconds

// Longer timeout:
signal: AbortSignal.timeout(10000), // 10 seconds
```

## ESP32 Firmware Customization

### Change Pump Pin

```cpp
// File: esp32_firmware/esp32_gravity_meter.ino
// Current: GPIO 2

// Change to different pin (support varies by ESP32 variant):
const int PUMP_PIN = 5;   // GPIO 5
const int PUMP_PIN = 12;  // GPIO 12
const int PUMP_PIN = 13;  // GPIO 13
```

Note: GPIO 0, 1, 3, 15, 16 have special functions - avoid for general use.

### Change Sensor Pin

```cpp
// Current: GPIO 34 (ADC0)

// Change to different analog pin:
const int MOISTURE_PIN = 35;  // ADC7
const int MOISTURE_PIN = 39;  // ADC3
```

### Adjust Moisture Sensor Calibration

```cpp
// Current calibration:
// Dry soil: 700, Wet soil: 200

// Better calibration (measure your sensor first):
// 1. Read raw value in dry soil
// 2. Read raw value in saturated soil
// 3. Update these values

moistureLevel = constrain(map(rawValue, 700, 200, 0, 100), 0, 100);

// Example new calibration:
moistureLevel = constrain(map(rawValue, 750, 150, 0, 100), 0, 100);
```

### Add Multiple Pumps

```cpp
// Original single pump:
const int PUMP_PIN = 2;

// Multiple pumps:
const int PUMP_1_PIN = 2;  // First pump
const int PUMP_2_PIN = 4;  // Second pump

// In setup:
pinMode(PUMP_1_PIN, OUTPUT);
pinMode(PUMP_2_PIN, OUTPUT);

// Modify handler to accept pump selection:
String pumpId = doc["pump_id"] | "1";
if (pumpId == "1") {
  digitalWrite(PUMP_1_PIN, HIGH);
} else if (pumpId == "2") {
  digitalWrite(PUMP_2_PIN, HIGH);
}
```

### Add Real Soil Moisture Reading

The current firmware supports this! Just connect a moisture sensor to GPIO 34.

## Testing & Debugging

### Testing API Locally

Use REST Client extension or curl:

```bash
# Test status endpoint
curl http://localhost:3000/api/esp32/status

# Test pump control
curl -X POST http://localhost:3000/api/esp32/pump \
  -H "Content-Type: application/json" \
  -d '{"action":"on","duration":3000}'
```

### Browser DevTools

```javascript
// In browser console:

// Check environment
console.log('ESP32_IP:', process.env.ESP32_IP)

// Test API
fetch('/api/esp32/status')
  .then(r => r.json())
  .then(d => console.log('ESP32 Response:', d))

// Manually set moisture for testing
localStorage.setItem('testMoisture', '25')
```

### ESP32 Serial Debugging

```cpp
// Add debug logging to firmware:
Serial.print("Moisture reading: ");
Serial.println(moistureLevel);

// View in Serial Monitor (Tools → Serial Monitor, 115200 baud)
```

## Performance Optimization

### Reduce Component Re-renders

```typescript
// Add React.memo to prevent unnecessary re-renders:
export default React.memo(GravityMeter);
```

### Lazy Load Heavy Features

```typescript
// Load component only when needed:
const HeavyComponent = dynamic(() => import('./HeavyComponent'), {
  loading: () => <p>Loading...</p>,
});
```

### Network Optimization

```typescript
// Increase poll interval if network is slow:
}, 2000);  // From 1000ms to 2000ms

// Reduce animation updates:
}, 1000);  // From 500ms to 1000ms
```

## Build Optimization

```bash
# Analyze bundle size
npm run build --analyze

# Production build with compression
npm run build
npm start  # Start production server

# Check what's included
npx next info
```

## Version Matching

Keep these versions compatible:

```json
{
  "next": "^14.0.0",
  "react": "^18.2.0",
  "typescript": "^5.0.0",
  "tailwindcss": "^3.0.0"
}
```

## Troubleshooting Development

| Issue | Solution |
|-------|----------|
| CSS not applying | Check Tailwind config, rebuild |
| API not responding | Verify `ESP32_IP` in `.env.local` |
| Component not updating | Check useEffect dependencies |
| Build fails | Check TypeScript errors with `npm run type-check` |
| Port 3000 already in use | `npx kill-port 3000` or use different port |

## Next Steps

1. Customize UI colors and layout to your preference
2. Add more data visualization (graphs, charts)
3. Implement data persistence (localStorage or database)
4. Add user settings/preferences
5. Create mobile-responsive layout
6. Add dark mode theme

---

**Happy customizing! 🎨**
