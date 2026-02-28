import { NextRequest, NextResponse } from 'next/server';
import mqtt from 'mqtt';

// server-side broker configuration (no NEXT_PUBLIC prefix)
const BROKER_URL = process.env.MQTT_BROKER;
const TOPIC_BASE = process.env.MQTT_TOPIC_BASE || 'gravity-meter';

let client: mqtt.MqttClient | null = null;

function getClient() {
  if (client && client.connected) {
    return client;
  }
  if (!BROKER_URL) {
    return null;
  }
  client = mqtt.connect(BROKER_URL);
  client.on('error', (err) => {
    console.error('MQTT client error', err);
  });
  return client;
}

export async function POST(request: NextRequest) {
  if (!BROKER_URL) {
    return NextResponse.json({ error: 'No MQTT broker configured' }, { status: 500 });
  }

  const data = await request.json();
  const { topic, payload } = data as { topic?: string; payload?: any };

  if (!topic || payload === undefined) {
    return NextResponse.json({ error: 'topic and payload required' }, { status: 400 });
  }

  const mqttClient = getClient();
  if (!mqttClient) {
    return NextResponse.json({ error: 'Failed to connect to MQTT broker' }, { status: 500 });
  }

  const fullTopic = `${TOPIC_BASE}/${topic}`;
  const message = typeof payload === 'object' ? JSON.stringify(payload) : String(payload);
  mqttClient.publish(fullTopic, message);

  return NextResponse.json({ status: 'ok', topic: fullTopic });
}
