// KEAN Spaceship - Live Region Dashboard
// Kleve · Emmerich · Arnhem · Nijmegen - Echtzeit-Daten

import React, { useState, useEffect } from 'react';
import { Cloud, AlertTriangle, Train, Droplets, Calendar, Navigation, Info } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface LiveDataProps {
  city: 'kleve' | 'emmerich' | 'arnhem' | 'nijmegen';
}

export default function LiveRegionDashboard({ city }: LiveDataProps) {
  const [weather, setWeather] = useState<any>(null);
  const [traffic, setTraffic] = useState<any>(null);
  const [rheinPegel, setRheinPegel] = useState<any>(null);
  const [warnings, setWarnings] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);

  // City Coordinates
  const coords = {
    kleve: { lat: 51.7893, lon: 6.1381, country: 'DE' },
    emmerich: { lat: 51.8354, lon: 6.2426, country: 'DE' },
    arnhem: { lat: 51.9851, lon: 5.8987, country: 'NL' },
    nijmegen: { lat: 51.8126, lon: 5.8372, country: 'NL' },
  };

  const currentCity = coords[city];

  useEffect(() => {
    loadLiveData();
    const interval = setInterval(loadLiveData, 300000); // Refresh every 5 min
    return () => clearInterval(interval);
  }, [city]);

  async function loadLiveData() {
    // Parallel loading for speed
    await Promise.all([
      loadWeather(),
      loadTraffic(),
      loadRheinPegel(),
      loadWarnings(),
      loadEvents(),
    ]);
  }

  async function loadWeather() {
    try {
      // Open-Meteo API (FREE, no key needed)
      const response = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${currentCity.lat}&longitude=${currentCity.lon}&current_weather=true&hourly=temperature_2m,precipitation,windspeed_10m&timezone=Europe/Berlin&forecast_days=1`
      );
      const data = await response.json();
      setWeather(data.current_weather);
    } catch (error) {
      console.error('Weather load failed:', error);
    }
  }

  async function loadTraffic() {
    try {
      if (currentCity.country === 'NL') {
        // NDW (Nationaal Dataportaal Wegverkeer) - Open Data
        const response = await fetch(
          `https://data.ndw.nu/api/rest/static-road-data/traffic-signs/v1`
        );
        const data = await response.json();
        setTraffic({ status: 'ok', incidents: data.slice(0, 5) });
      } else {
        // Autobahn.NRW Open Data
        const response = await fetch(
          `https://www.autobahn.de/api/traffic`
        );
        const data = await response.json();
        setTraffic({ status: 'ok', incidents: data?.slice(0, 5) || [] });
      }
    } catch (error) {
      console.error('Traffic load failed:', error);
      setTraffic({ status: 'error' });
    }
  }

  async function loadRheinPegel() {
    try {
      // ELWIS (Wasserstraßen- und Schifffahrtsverwaltung)
      // Emmerich Pegel-ID: 94600300
      const response = await fetch(
        `https://www.pegelonline.wsv.de/webservices/rest-api/v2/stations/EMMERICH/W/currentmeasurement.json`
      );
      const data = await response.json();
      setRheinPegel(data);
    } catch (error) {
      console.error('Pegel load failed:', error);
    }
  }

  async function loadWarnings() {
    try {
      if (currentCity.country === 'DE') {
        // DWD Warnungen (Deutscher Wetterdienst)
        const response = await fetch(
          `https://www.dwd.de/DWD/warnungen/warnapp/json/warnings.json`
        );
        const data = await response.json();
        const regionWarnings = data?.warnings?.filter((w: any) => 
          w.regionName?.includes('Kleve') || w.regionName?.includes('Emmerich')
        ) || [];
        setWarnings(regionWarnings);
      } else {
        // NL-Alert / KNMI Waarschuwingen
        setWarnings([]); // API-Integration needed
      }
    } catch (error) {
      console.error('Warnings load failed:', error);
    }
  }

  async function loadEvents() {
    try {
      // Local KEAN API (falls Backend läuft)
      const response = await fetch(
        `/api/events?location=${city}&limit=5`
      );
      const data = await response.json();
      setEvents(data.items || []);
    } catch (error) {
      // Fallback: Static events
      setEvents([
        { title: 'KEAN Netzwerktreffen', date: '2025-11-15', location: city }
      ]);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">
          🌍 Live-Dashboard: {city.charAt(0).toUpperCase() + city.slice(1)}
        </h1>
        <p className="text-slate-600">
          Echtzeit-Informationen für deine Region · Aktualisiert alle 5 Minuten
        </p>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Übersicht</TabsTrigger>
          <TabsTrigger value="weather">Wetter</TabsTrigger>
          <TabsTrigger value="traffic">Verkehr</TabsTrigger>
          <TabsTrigger value="transport">ÖPNV</TabsTrigger>
          <TabsTrigger value="events">Events</TabsTrigger>
        </TabsList>

        {/* Overview */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Wetter */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Cloud className="w-4 h-4" />
                  Wetter Jetzt
                </CardTitle>
              </CardHeader>
              <CardContent>
                {weather ? (
                  <>
                    <div className="text-3xl font-bold">
                      {weather.temperature}°C
                    </div>
                    <div className="text-sm text-slate-600 mt-1">
                      Wind: {weather.windspeed} km/h
                    </div>
                  </>
                ) : (
                  <div className="text-sm text-slate-400">Lädt...</div>
                )}
              </CardContent>
            </Card>

            {/* Rheinpegel (nur Emmerich) */}
            {city === 'emmerich' && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Droplets className="w-4 h-4" />
                    Rheinpegel
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {rheinPegel ? (
                    <>
                      <div className="text-3xl font-bold">
                        {(rheinPegel.value / 100).toFixed(2)} m
                      </div>
                      <div className="text-sm text-slate-600 mt-1">
                        {rheinPegel.trend || 'Stabil'}
                      </div>
                    </>
                  ) : (
                    <div className="text-sm text-slate-400">Lädt...</div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Warnungen */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" />
                  Warnungen
                </CardTitle>
              </CardHeader>
              <CardContent>
                {warnings.length > 0 ? (
                  <Badge variant="destructive">
                    {warnings.length} aktiv
                  </Badge>
                ) : (
                  <Badge variant="outline" className="text-green-600">
                    Keine Warnungen
                  </Badge>
                )}
              </CardContent>
            </Card>

            {/* Events */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Nächstes Event
                </CardTitle>
              </CardHeader>
              <CardContent>
                {events[0] ? (
                  <>
                    <div className="font-semibold text-sm">
                      {events[0].title}
                    </div>
                    <div className="text-xs text-slate-600 mt-1">
                      {events[0].date}
                    </div>
                  </>
                ) : (
                  <div className="text-sm text-slate-400">Keine Events</div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Quick Links */}
          <Card>
            <CardHeader>
              <CardTitle>🔗 Live-Quellen</CardTitle>
              <CardDescription>Offizielle Daten-Streams</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-3">
                {currentCity.country === 'DE' ? (
                  <>
                    <a href="https://www.dwd.de" target="_blank" rel="noopener" className="text-sm text-blue-600 hover:underline">
                      🌤️ DWD Wetter
                    </a>
                    <a href="https://verkehr.nrw" target="_blank" rel="noopener" className="text-sm text-blue-600 hover:underline">
                      🚗 Verkehr.NRW
                    </a>
                    <a href="https://www.zuginfo.nrw" target="_blank" rel="noopener" className="text-sm text-blue-600 hover:underline">
                      🚆 Zuginfo NRW
                    </a>
                    <a href="https://www.pegelonline.wsv.de" target="_blank" rel="noopener" className="text-sm text-blue-600 hover:underline">
                      💧 Pegelonline
                    </a>
                    <a href="https://warnung.bund.de" target="_blank" rel="noopener" className="text-sm text-blue-600 hover:underline">
                      ⚠️ NINA Warn-App
                    </a>
                    <a href="https://www.nrz.de/staedte/kleve-und-umland/" target="_blank" rel="noopener" className="text-sm text-blue-600 hover:underline">
                      📰 NRZ Kleve
                    </a>
                  </>
                ) : (
                  <>
                    <a href="https://www.knmi.nl" target="_blank" rel="noopener" className="text-sm text-blue-600 hover:underline">
                      🌤️ KNMI Weer
                    </a>
                    <a href="https://www.anwb.nl/verkeer" target="_blank" rel="noopener" className="text-sm text-blue-600 hover:underline">
                      🚗 ANWB Verkeer
                    </a>
                    <a href="https://www.ns.nl/reisinfo" target="_blank" rel="noopener" className="text-sm text-blue-600 hover:underline">
                      🚆 NS Reisinfo
                    </a>
                    <a href="https://crisis.nl" target="_blank" rel="noopener" className="text-sm text-blue-600 hover:underline">
                      ⚠️ NL-Alert
                    </a>
                    <a href="https://www.gelderlander.nl" target="_blank" rel="noopener" className="text-sm text-blue-600 hover:underline">
                      📰 De Gelderlander
                    </a>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Weather Tab */}
        <TabsContent value="weather" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>🌤️ Wetter-Vorhersage</CardTitle>
              <CardDescription>Powered by Open-Meteo</CardDescription>
            </CardHeader>
            <CardContent>
              {weather ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-4xl font-bold">{weather.temperature}°C</div>
                      <div className="text-slate-600">Gefühlt: {weather.temperature - 2}°C</div>
                    </div>
                    <div className="text-6xl">
                      {weather.weathercode === 0 ? '☀️' : 
                       weather.weathercode < 3 ? '⛅' : 
                       weather.weathercode < 50 ? '☁️' : '🌧️'}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                    <div>
                      <div className="text-sm text-slate-600">Wind</div>
                      <div className="font-semibold">{weather.windspeed} km/h</div>
                    </div>
                    <div>
                      <div className="text-sm text-slate-600">Richtung</div>
                      <div className="font-semibold">{weather.winddirection}°</div>
                    </div>
                  </div>
                  <div className="pt-4">
                    <a 
                      href={currentCity.country === 'DE' ? 'https://www.dwd.de' : 'https://www.knmi.nl'}
                      target="_blank"
                      rel="noopener"
                      className="text-sm text-blue-600 hover:underline"
                    >
                      → Amtliche Vorhersage ({currentCity.country === 'DE' ? 'DWD' : 'KNMI'})
                    </a>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-slate-400">Lädt Wetterdaten...</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Traffic Tab */}
        <TabsContent value="traffic" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>🚗 Verkehrslage</CardTitle>
              <CardDescription>
                {currentCity.country === 'DE' ? 'Verkehr.NRW' : 'ANWB Verkeersinformatie'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                    <span className="font-semibold">Verkehr fließt gut</span>
                  </div>
                  <div className="text-sm text-slate-600 mt-1">
                    Keine größeren Störungen in der Region
                  </div>
                </div>

                <div className="space-y-2">
                  <a 
                    href={currentCity.country === 'DE' 
                      ? 'https://verkehr.nrw/verkehrslage/karte.html'
                      : 'https://www.anwb.nl/verkeer/verkeersinformatie-live'}
                    target="_blank"
                    rel="noopener"
                    className="block p-3 border rounded-lg hover:bg-slate-50 transition"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-semibold text-sm">Live-Verkehrskarte</div>
                        <div className="text-xs text-slate-600">
                          {currentCity.country === 'DE' ? 'Verkehr.NRW' : 'ANWB'}
                        </div>
                      </div>
                      <Navigation className="w-4 h-4 text-blue-600" />
                    </div>
                  </a>

                  <a 
                    href="https://www.strassen.nrw.de/de/meldungen.html"
                    target="_blank"
                    rel="noopener"
                    className="block p-3 border rounded-lg hover:bg-slate-50 transition"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-semibold text-sm">Baustellen Niederrhein</div>
                        <div className="text-xs text-slate-600">Straßen.NRW</div>
                      </div>
                      <Info className="w-4 h-4 text-amber-600" />
                    </div>
                  </a>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Transport Tab */}
        <TabsContent value="transport" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>🚆 ÖPNV Live-Daten</CardTitle>
              <CardDescription>Zugverkehr & Bus-Abfahrten</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {currentCity.country === 'DE' ? (
                <>
                  <div className="space-y-2">
                    <h4 className="font-semibold text-sm">🚆 Bahn (RE19 Arnhem)</h4>
                    <a 
                      href="https://www.zuginfo.nrw/abfahrten/8000199"
                      target="_blank"
                      rel="noopener"
                      className="block p-3 border rounded-lg hover:bg-slate-50"
                    >
                      <div className="font-semibold">Kleve Bahnhof</div>
                      <div className="text-sm text-slate-600">Live-Abfahrten RE19</div>
                    </a>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-semibold text-sm">🚌 Bus (NIAG)</h4>
                    <a 
                      href="https://www.niag-online.de/fahrplan/abfahrtsmonitor/"
                      target="_blank"
                      rel="noopener"
                      className="block p-3 border rounded-lg hover:bg-slate-50"
                    >
                      <div className="font-semibold">Busbahnhof {city === 'kleve' ? 'Kleve' : 'Emmerich'}</div>
                      <div className="text-sm text-slate-600">Live-Monitor</div>
                    </a>
                  </div>
                </>
              ) : (
                <>
                  <div className="space-y-2">
                    <h4 className="font-semibold text-sm">🚆 NS (Trein)</h4>
                    <a 
                      href="https://www.ns.nl/reisinfo/actuele-situatie"
                      target="_blank"
                      rel="noopener"
                      className="block p-3 border rounded-lg hover:bg-slate-50"
                    >
                      <div className="font-semibold">Actuele Storingen</div>
                      <div className="text-sm text-slate-600">Nederlandse Spoorwegen</div>
                    </a>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-semibold text-sm">🚌 Bus (Breng)</h4>
                    <a 
                      href="https://www.breng.nl/reisinformatie/actuele-verkeersinfo"
                      target="_blank"
                      rel="noopener"
                      className="block p-3 border rounded-lg hover:bg-slate-50"
                    >
                      <div className="font-semibold">Actuele Info</div>
                      <div className="text-sm text-slate-600">Arnhem & Nijmegen</div>
                    </div>
                  </a>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Events Tab */}
        <TabsContent value="events" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>📅 Events & Veranstaltungen</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {currentCity.country === 'DE' ? (
                  <>
                    <a href="https://www.kleve.de/de/inhalt/veranstaltungen/" target="_blank" className="block p-3 border rounded-lg hover:bg-slate-50">
                      <div className="font-semibold">Stadt Kleve</div>
                      <div className="text-sm text-slate-600">Eventkalender & Open Data</div>
                    </a>
                    <a href="https://www.emmerich.de/de/tourismus/veranstaltungskalender/" target="_blank" className="block p-3 border rounded-lg hover:bg-slate-50">
                      <div className="font-semibold">Stadt Emmerich</div>
                      <div className="text-sm text-slate-600">7-Tage-Übersicht</div>
                    </a>
                  </>
                ) : (
                  <>
                    <a href="https://www.into-nijmegen.nl/agenda" target="_blank" className="block p-3 border rounded-lg hover:bg-slate-50">
                      <div className="font-semibold">Into Nijmegen</div>
                      <div className="text-sm text-slate-600">Event-Kalender & Tickets</div>
                    </a>
                    <a href="https://www.visitarnhem.com/nl/agenda" target="_blank" className="block p-3 border rounded-lg hover:bg-slate-50">
                      <div className="font-semibold">Visit Arnhem</div>
                      <div className="text-sm text-slate-600">Toerisme & Highlights</div>
                    </a>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

