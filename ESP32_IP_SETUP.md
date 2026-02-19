# ESP32 IP Configuration Guide

## Finding Your ESP32 IP Address

### Method 1: Serial Monitor (Recommended)
1. Connect ESP32 to your computer via USB
2. Open Arduino IDE → Tools → Serial Monitor (115200 baud)
3. Reset ESP32 (press RST button)
4. Look for the line: `IP address: 192.168.x.xxx`

### Method 2: Router Admin Panel
1. Login to your WiFi router's admin panel (usually 192.168.1.1)
2. Look for "Connected Devices" or "DHCP Clients"
3. Find the ESP32 device and note its IP address

### Method 3: Arduino Sketch (Without Firmware Upload)
```cpp
#include <WiFi.h>

void setup() {
  Serial.begin(115200);
  WiFi.mode(WIFI_STA);
  WiFi.begin("YOUR_SSID", "YOUR_PASSWORD");
  
  int count = 0;
  while (WiFi.status() != WL_CONNECTED && count < 20) {
    delay(500);
    count++;
  }
  
  Serial.print("ESP32 IP: ");
  Serial.println(WiFi.localIP());
}

void loop() {}
```

## Configuration File Template

Create `.env.local` in your project root:

```env
# Required: ESP32 IP Address (find this using one of the methods above)
ESP32_IP=192.168.1.100

# Optional: ESP32 Port (default is 80)
ESP32_PORT=80

# Optional: API Request Timeout (milliseconds)
ESP32_TIMEOUT=5000
```

## Static IP Assignment (Advanced)

To prevent ESP32 IP from changing, you can assign a static IP:

### Option A: In Firmware (Arduino Code)
```cpp
WiFi.config(
  IPAddress(192, 168, 1, 100),     // static IP
  IPAddress(192, 168, 1, 1),       // gateway
  IPAddress(255, 255, 255, 0),     // subnet mask
  IPAddress(8, 8, 8, 8)            // DNS
);
WiFi.begin(ssid, password);
```

### Option B: Router DHCP Reservation
1. Login to your router
2. Find DHCP/DHCP Reservation settings
3. Add ESP32 MAC address with reserved IP

## Troubleshooting IP Issues

| Problem | Solution |
|---------|----------|
| Connection timeout | Check WiFi network, verify SSID/password in code |
| IP keeps changing | Use static IP assignment in firmware or router |
| Can't find IP in Serial Monitor | Check baud rate is 115200, reload Arduino sketch |
| IP shows as 0.0.0.0 | WiFi not connected, verify router credentials |

## Testing Connection

Once you have the IP, test the connection:

```bash
# Test basic connectivity
curl http://192.168.1.100

# Test status endpoint
curl http://192.168.1.100/status

# Test pump control
curl -X POST http://192.168.1.100/pump \
  -H "Content-Type: application/json" \
  -d '{"action":"on","duration":5000}'
```

If successful, you'll see JSON responses from the ESP32.
