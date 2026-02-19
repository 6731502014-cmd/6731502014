'use client';

import { useEffect, useState } from 'react';

interface MeterReading {
  moisture: number;
  gravity: number;
}

export default function GravityMeter() {
  const [moisture, setMoisture] = useState(50); // 0-100 scale
  const [pumpActive, setPumpActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [espConnected, setEspConnected] = useState(false);

  // Simulate moisture decrease (or fetch real sensor data)
  useEffect(() => {
    const interval = setInterval(() => {
      setMoisture((prev) => {
        if (pumpActive) {
          // When pump is on, moisture increases rapidly
          return Math.min(prev + 1, 100);
        } else {
          // When pump is off, moisture slowly decreases
          return Math.max(prev - 0.2, 0);
        }
      });
    }, 500);

    return () => clearInterval(interval);
  }, [pumpActive]);

  // Check ESP32 connection on mount
  useEffect(() => {
    checkEspConnection();
  }, []);

  const checkEspConnection = async () => {
    try {
      const response = await fetch('/api/esp32/status');
      setEspConnected(response.ok);
    } catch {
      setEspConnected(false);
    }
  };

  const handleWaterClick = async () => {
    setLoading(true);
    try {
      // Send command to ESP32 to turn on pump
      const response = await fetch('/api/esp32/pump', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'on', duration: 5000 }), // 5 seconds
      });

      if (response.ok) {
        setPumpActive(true);
        // Auto turn off after 5 seconds
        setTimeout(() => setPumpActive(false), 5000);
      }
    } catch (error) {
      console.error('Failed to control pump:', error);
      alert('Failed to connect to ESP32. Make sure it is online.');
    } finally {
      setLoading(false);
    }
  };

  // Calculate vertical position based on moisture (gravity effect)
  const gravity = ((100 - moisture) / 100) * 300; // 0-300px fall distance
  const opacityIntensity = moisture / 100; // Visual feedback for moisture level

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-blue-50 to-blue-100 p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-2xl w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            🌱 Gravity Meter
          </h1>
          <p className="text-gray-600">Watch the soil moisture level</p>
          <div className="mt-4 flex items-center justify-center gap-2">
            <div
              className={`w-3 h-3 rounded-full ${
                espConnected ? 'bg-green-500' : 'bg-red-500'
              }`}
            ></div>
            <span className="text-sm text-gray-700">
              ESP32: {espConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
        </div>

        {/* Main meter container */}
        <div className="bg-gradient-to-b from-sky-200 to-sky-100 rounded-xl p-8 mb-8 relative overflow-hidden border-2 border-sky-300 shadow-inner">
          {/* Moisture reading display */}
          <div className="text-center mb-6">
            <div className="text-5xl font-bold text-blue-600">
              {moisture.toFixed(1)}%
            </div>
            <p className="text-gray-700 text-sm mt-2">Soil Moisture</p>
          </div>

          {/* Meter visualization area */}
          <div className="h-96 relative bg-white rounded-lg border-2 border-gray-300 overflow-hidden shadow-inner">
            {/* Falling icon container */}
            <div
              className="absolute left-1/2 transform -translate-x-1/2 transition-all duration-300 ease-out"
              style={{
                top: `${gravity}px`,
                opacity: 0.3 + opacityIntensity * 0.7,
              }}
            >
              <div className="text-6xl">
                {moisture > 70 ? '🌊' : moisture > 40 ? '💧' : '☔'}
              </div>
            </div>

            {/* Water level visualization */}
            <div
              className="absolute bottom-0 w-full bg-gradient-to-t from-blue-400 to-blue-300 opacity-40 transition-all duration-500"
              style={{ height: `${moisture * 2}px` }}
            ></div>

            {/* Vertical guides */}
            <div className="absolute inset-0 pointer-events-none">
              {[0, 25, 50, 75, 100].map((mark) => (
                <div
                  key={mark}
                  className="absolute w-full border-t border-dashed border-gray-300 opacity-40"
                  style={{ top: `${(mark / 100) * 384}px` }}
                >
                  <span className="absolute right-2 text-xs text-gray-500 -translate-y-2">
                    {mark}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Status text */}
          <div className="mt-6 text-center">
            <p className="text-gray-700 font-semibold">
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
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex gap-4">
          <button
            onClick={handleWaterClick}
            disabled={loading || pumpActive}
            className="flex-1 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white font-bold py-4 px-6 rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl disabled:shadow-none text-lg"
          >
            {loading ? '⏳ Activating...' : pumpActive ? '💧 Pump Active' : '💧 Water'}
          </button>
          <button
            onClick={checkEspConnection}
            className="flex-1 bg-gray-500 hover:bg-gray-600 text-white font-bold py-4 px-6 rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl"
          >
            🔄 Check ESP32
          </button>
        </div>

        {/* Info section */}
        <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <h3 className="font-bold text-gray-800 mb-2">ℹ How it works:</h3>
          <ul className="text-sm text-gray-700 space-y-1">
            <li>• The icon falls when soil dries out (gravity effect)</li>
            <li>• Click "Water" to activate the pump on your ESP32</li>
            <li>• The icon floats back up as soil moisture increases</li>
            <li>• Make sure your ESP32 is connected to the network</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
