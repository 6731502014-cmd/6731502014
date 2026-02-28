import { NextRequest, NextResponse } from 'next/server';

// Replace with your actual ESP32 IP address
const ESP32_IP = process.env.ESP32_IP || '192.168.1.100';
const ESP32_PORT = process.env.ESP32_PORT || '80';
// optional MQTT broker configuration (used if present to forward commands)
const MQTT_BROKER = process.env.MQTT_BROKER;
const TOPIC_BASE = process.env.MQTT_TOPIC_BASE || 'gravity-meter';

// lazily-created mqtt client
let mqttClient: import('mqtt').MqttClient | null = null;
function getMqttClient() {
  if (mqttClient && mqttClient.connected) return mqttClient;
  if (MQTT_BROKER) {
    mqttClient = require('mqtt').connect(MQTT_BROKER);
    mqttClient.on('error', (e: any) => console.error('mqtt error', e));
  }
  return mqttClient;
}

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

    if (MQTT_BROKER) {
      // publish the command to MQTT instead of calling device directly
      const client = getMqttClient();
      if (client) {
        client.publish(`${TOPIC_BASE}/pump`, JSON.stringify({ action, duration: duration || 5000 }));
        return NextResponse.json({ status: 'success', message: 'Pump command published to MQTT' }, { status: 200 });
      }
      // fall through to HTTP if mqtt fails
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
