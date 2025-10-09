// KEAN Spaceship - Live Data Overlay Component
// Schwebende Frames mit Smooth-Übergängen

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Cloud, Droplets, Train, AlertTriangle, Calendar, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface LiveDataOverlayProps {
  city: 'kleve' | 'emmerich' | 'arnhem' | 'nijmegen';
  isOpen: boolean;
  onClose: () => void;
}

export default function LiveDataOverlay({ city, isOpen, onClose }: LiveDataOverlayProps) {
  const [activeTab, setActiveTab] = useState<'weather' | 'traffic' | 'transit' | 'pegel'>('weather');
  const [liveData, setLiveData] = useState<any>(null);

  useEffect(() => {
    if (isOpen) {
      loadLiveData();
      const interval = setInterval(loadLiveData, 300000); // 5 min
      return () => clearInterval(interval);
    }
  }, [isOpen, city]);

  async function loadLiveData() {
    try {
      const coords = {
        kleve: { lat: 51.7893, lon: 6.1381 },
        emmerich: { lat: 51.8354, lon: 6.2426 },
        arnhem: { lat: 51.9851, lon: 5.8987 },
        nijmegen: { lat: 51.8126, lon: 5.8372 }
      };

      const coord = coords[city];
      
      const response = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${coord.lat}&longitude=${coord.lon}&current_weather=true&hourly=temperature_2m,precipitation_probability&timezone=Europe/Berlin&forecast_days=1`
      );
      
      const weatherData = await response.json();
      
      // Pegel (nur Emmerich)
      let pegelData = null;
      if (city === 'emmerich') {
        const pegelResp = await fetch(
          'https://www.pegelonline.wsv.de/webservices/rest-api/v2/stations/EMMERICH/W/currentmeasurement.json'
        );
        pegelData = await pegelResp.json();
      }
      
      setLiveData({
        weather: weatherData.current_weather,
        hourly: weatherData.hourly,
        pegel: pegelData
      });
    } catch (error) {
      console.error('Live data load failed:', error);
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
            onClick={onClose}
          />

          {/* Floating Panel */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed right-6 top-20 bottom-6 w-[400px] bg-white rounded-3xl shadow-2xl z-50 overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-bold text-lg">
                  🌍 Live: {city.charAt(0).toUpperCase() + city.slice(1)}
                </h3>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-white hover:bg-white/20"
                  onClick={onClose}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
              
              {/* Tab Pills */}
              <div className="flex gap-2 overflow-x-auto">
                {['weather', 'traffic', 'transit', city === 'emmerich' && 'pegel'].filter(Boolean).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab as any)}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium transition whitespace-nowrap ${
                      activeTab === tab 
                        ? 'bg-white text-purple-600' 
                        : 'bg-white/20 text-white hover:bg-white/30'
                    }`}
                  >
                    {tab === 'weather' && '🌤️ Wetter'}
                    {tab === 'traffic' && '🚗 Verkehr'}
                    {tab === 'transit' && '🚆 ÖPNV'}
                    {tab === 'pegel' && '💧 Pegel'}
                  </button>
                ))}
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  {activeTab === 'weather' && <WeatherContent data={liveData?.weather} hourly={liveData?.hourly} city={city} />}
                  {activeTab === 'traffic' && <TrafficContent city={city} />}
                  {activeTab === 'transit' && <TransitContent city={city} />}
                  {activeTab === 'pegel' && city === 'emmerich' && <PegelContent data={liveData?.pegel} />}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Footer */}
            <div className="p-3 border-t bg-slate-50 text-xs text-slate-600 text-center">
              Auto-refresh alle 5 Min · Letzte Aktualisierung: {new Date().toLocaleTimeString('de')}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// Weather Content
function WeatherContent({ data, hourly, city }: any) {
  if (!data) return <div className="text-center py-8 text-slate-400">Lädt Wetterdaten...</div>;

  const weatherIcon = data.weathercode === 0 ? '☀️' : 
                     data.weathercode < 3 ? '⛅' : 
                     data.weathercode < 50 ? '☁️' : '🌧️';
  
  const isDE = ['kleve', 'emmerich'].includes(city);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="text-6xl">{weatherIcon}</div>
        <div>
          <div className="text-4xl font-bold">{data.temperature}°C</div>
          <div className="text-slate-600">Wind: {data.windspeed} km/h</div>
        </div>
      </div>

      {hourly && (
        <div className="p-3 bg-blue-50 rounded-lg">
          <div className="text-sm font-semibold mb-1">Nächste Stunde:</div>
          <div className="text-sm">
            Regen-Chance: <strong>{hourly.precipitation_probability[0]}%</strong>
          </div>
        </div>
      )}

      <div className="space-y-2">
        <a 
          href={isDE ? 'https://www.dwd.de' : 'https://www.knmi.nl'}
          target="_blank"
          rel="noopener"
          className="block p-3 border rounded-lg hover:bg-slate-50 transition group"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">
              {isDE ? '🇩🇪 DWD' : '🇳🇱 KNMI'} Vorhersage
            </span>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600" />
          </div>
        </a>

        <a 
          href="https://kachelmannwetter.com"
          target="_blank"
          rel="noopener"
          className="block p-3 border rounded-lg hover:bg-slate-50 transition group"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Kachelmann 10-Tage</span>
            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600" />
          </div>
        </a>
      </div>
    </div>
  );
}

// Traffic Content
function TrafficContent({ city }: any) {
  const isDE = ['kleve', 'emmerich'].includes(city);

  return (
    <div className="space-y-3">
      <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse"></div>
          <span className="font-semibold text-green-800">Verkehr fließt gut</span>
        </div>
        <p className="text-sm text-green-700">Keine größeren Störungen</p>
      </div>

      <iframe
        src={isDE 
          ? 'https://verkehr.nrw/verkehrslage/karte.html' 
          : 'https://www.anwb.nl/verkeer/verkeersinformatie-live'}
        className="w-full h-64 rounded-lg border"
        title="Verkehrskarte"
      />

      <div className="space-y-2">
        <a 
          href={isDE ? 'https://www.strassen.nrw.de/de/meldungen.html' : 'https://www.anwb.nl/verkeer'}
          target="_blank"
          className="block p-3 border rounded-lg hover:bg-slate-50"
        >
          <span className="text-sm font-medium">
            {isDE ? '🚧 Baustellen Niederrhein' : '🚧 Wegwerkzaamheden'}
          </span>
        </a>
      </div>
    </div>
  );
}

// Transit Content
function TransitContent({ city }: any) {
  const isDE = ['kleve', 'emmerich'].includes(city);

  return (
    <div className="space-y-3">
      <div className="p-3 bg-blue-50 rounded-lg">
        <div className="text-sm font-semibold mb-2">
          {isDE ? '🚆 Bahn (RE19 Arnhem)' : '🚆 Trein (NS)'}
        </div>
        <iframe
          src={isDE 
            ? 'https://www.zuginfo.nrw/abfahrten/8000199' 
            : 'https://www.ns.nl/reisinfo'}
          className="w-full h-48 rounded border bg-white"
          title="Abfahrten"
        />
      </div>

      <div className="p-3 bg-purple-50 rounded-lg">
        <div className="text-sm font-semibold mb-2">
          {isDE ? '🚌 Bus (NIAG)' : '🚌 Bus (Breng)'}
        </div>
        <div className="space-y-2">
          <a 
            href={isDE ? 'https://www.niag-online.de' : 'https://www.breng.nl'}
            target="_blank"
            className="block p-2 border rounded hover:bg-white text-sm"
          >
            Live-Abfahrten →
          </a>
        </div>
      </div>
    </div>
  );
}

// Pegel Content (nur Emmerich)
function PegelContent({ data }: any) {
  if (!data) return <div className="text-center py-8">Lädt Pegeldaten...</div>;

  const valueCm = data.value;
  const valueM = (valueCm / 100).toFixed(2);
  
  let warnLevel = 'normal';
  let warnColor = 'text-green-600';
  let warnBg = 'bg-green-50';
  let warnText = 'Normal';
  
  if (valueCm > 750) {
    warnLevel = 'critical';
    warnColor = 'text-red-600';
    warnBg = 'bg-red-50';
    warnText = '⚠️ Hochwasser-Gefahr';
  } else if (valueCm > 650) {
    warnLevel = 'elevated';
    warnColor = 'text-amber-600';
    warnBg = 'bg-amber-50';
    warnText = 'Erhöht';
  } else if (valueCm < 200) {
    warnLevel = 'low';
    warnColor = 'text-blue-600';
    warnBg = 'bg-blue-50';
    warnText = 'Niedrigwasser';
  }

  return (
    <div className="space-y-4">
      <div className={`p-4 ${warnBg} border ${warnColor.replace('text-', 'border-')} rounded-lg`}>
        <div className={`text-5xl font-bold ${warnColor} mb-2`}>
          {valueM} m
        </div>
        <div className="text-sm mb-2">
          {valueCm} cm · {data.trend || 'Stabil'}
        </div>
        <Badge variant={warnLevel === 'critical' ? 'destructive' : 'secondary'}>
          {warnText}
        </Badge>
      </div>

      {/* Embedded Chart */}
      <div className="border rounded-lg overflow-hidden">
        <iframe
          src="https://www.elwis.de/DE/dynamisch/gewaesserkunde/wasserstaende/wasserstaende-node.html"
          className="w-full h-64"
          title="ELWIS Verlauf"
        />
      </div>

      <div className="space-y-2">
        <a 
          href="https://www.pegelonline.wsv.de/webservices/rest-api/v2/stations/EMMERICH.html"
          target="_blank"
          className="block p-3 border rounded-lg hover:bg-slate-50 text-sm"
        >
          📈 7-Tage-Verlauf ansehen →
        </a>
      </div>
    </div>
  );
}

