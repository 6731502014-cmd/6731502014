import { NextRequest, NextResponse } from 'next/server';

// Replace with your actual ESP32 IP address
const ESP32_IP = process.env.ESP32_IP || '192.168.1.100';
const ESP32_PORT = process.env.ESP32_PORT || '80';

export async function GET(request: NextRequest) {
  // if an MQTT broker is configured the dashboard may use that instead
  if (MQTT_BROKER) {
    return NextResponse.json(
      { status: 'connected', via: 'mqtt' },
      { status: 200 }
    );
  }

  try {
    const response = await fetch(`http://${ESP32_IP}:${ESP32_PORT}/status`, {
      method: 'GET',
      signal: AbortSignal.timeout(5000), // 5 second timeout
    });

    if (!response.ok) {
      throw new Error(`ESP32 responded with status ${response.status}`);
    }

    const data = await response.json();
    return NextResponse.json(
      { status: 'connected', esp32Data: data },
      { status: 200 }
    );
  } catch (error) {
    console.error('ESP32 connection error:', error);
    return NextResponse.json(
      { status: 'disconnected', error: 'Failed to reach ESP32' },
      { status: 500 }
    );
  }
}
