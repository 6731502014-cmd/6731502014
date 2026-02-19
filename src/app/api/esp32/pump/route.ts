import { NextRequest, NextResponse } from 'next/server';

// Replace with your actual ESP32 IP address
const ESP32_IP = process.env.ESP32_IP || '192.168.1.100';
const ESP32_PORT = process.env.ESP32_PORT || '80';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, duration } = body;

    if (!action || !['on', 'off'].includes(action)) {
      return NextResponse.json(
        { error: 'Invalid action. Must be "on" or "off"' },
        { status: 400 }
      );
    }

    // Send command to ESP32
    const response = await fetch(`http://${ESP32_IP}:${ESP32_PORT}/pump`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        action,
        duration: duration || 5000, // Default 5 seconds
      }),
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      throw new Error(`ESP32 responded with status ${response.status}`);
    }

    const data = await response.json();
    return NextResponse.json(
      { status: 'success', message: `Pump ${action} command sent`, esp32Response: data },
      { status: 200 }
    );
  } catch (error) {
    console.error('ESP32 pump control error:', error);
    return NextResponse.json(
      { status: 'error', message: 'Failed to control pump' },
      { status: 500 }
    );
  }
}
