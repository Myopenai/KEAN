// KEAN Spaceship - Floating Live Widget
// Schwebendes Mini-Widget mit Klick-Erweiterung

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cloud, Maximize2, Minimize2 } from 'lucide-react';
import LiveDataOverlay from './LiveDataOverlay';

interface FloatingLiveWidgetProps {
  city: 'kleve' | 'emmerich' | 'arnhem' | 'nijmegen';
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
}

export default function FloatingLiveWidget({ 
  city, 
  position = 'bottom-right' 
}: FloatingLiveWidgetProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [weather, setWeather] = useState<any>(null);
  const [pegel, setPegel] = useState<any>(null);

  useEffect(() => {
    loadQuickData();
    const interval = setInterval(loadQuickData, 300000); // 5 min
    return () => clearInterval(interval);
  }, [city]);

  async function loadQuickData() {
    const coords = {
      kleve: { lat: 51.7893, lon: 6.1381 },
      emmerich: { lat: 51.8354, lon: 6.2426 },
      arnhem: { lat: 51.9851, lon: 5.8987 },
      nijmegen: { lat: 51.8126, lon: 5.8372 }
    };

    try {
      const coord = coords[city];
      const response = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${coord.lat}&longitude=${coord.lon}&current_weather=true`
      );
      const data = await response.json();
      setWeather(data.current_weather);

      // Pegel für Emmerich
      if (city === 'emmerich') {
        const pegelResp = await fetch(
          'https://www.pegelonline.wsv.de/webservices/rest-api/v2/stations/EMMERICH/W/currentmeasurement.json'
        );
        const pegelData = await pegelResp.json();
        setPegel(pegelData);
      }
    } catch (error) {
      console.error('Quick data failed:', error);
    }
  }

  const positionClasses = {
    'top-left': 'top-6 left-6',
    'top-right': 'top-6 right-6',
    'bottom-left': 'bottom-6 left-6',
    'bottom-right': 'bottom-6 right-6'
  };

  return (
    <>
      {/* Floating Mini Widget */}
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.5, type: 'spring' }}
        className={`fixed ${positionClasses[position]} z-30`}
      >
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsExpanded(true)}
          className="bg-white rounded-2xl shadow-xl p-4 hover:shadow-2xl transition cursor-pointer min-w-[160px]"
        >
          <div className="flex items-center gap-3">
            <Cloud className="w-6 h-6 text-blue-600" />
            <div className="text-left">
              {weather ? (
                <>
                  <div className="font-bold text-xl">{weather.temperature}°C</div>
                  <div className="text-xs text-slate-600">{city}</div>
                </>
              ) : (
                <div className="text-sm text-slate-400">Lädt...</div>
              )}
            </div>
            <Maximize2 className="w-4 h-4 text-slate-400 ml-auto" />
          </div>

          {/* Pegel Preview (nur Emmerich) */}
          {city === 'emmerich' && pegel && (
            <div className="mt-2 pt-2 border-t">
              <div className="text-xs text-slate-600">Rheinpegel</div>
              <div className="font-semibold text-sm">
                {(pegel.value / 100).toFixed(2)} m
              </div>
            </div>
          )}
        </motion.button>
      </motion.div>

      {/* Expanded Overlay */}
      <LiveDataOverlay
        city={city}
        isOpen={isExpanded}
        onClose={() => setIsExpanded(false)}
      />
    </>
  );
}

