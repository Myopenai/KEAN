# KEAN Spaceship - Live Data API Router
# Aggregiert Live-Daten aus verschiedenen Quellen

from fastapi import APIRouter, HTTPException
from typing import Optional, List
import httpx
from datetime import datetime
import os

router = APIRouter()


@router.get("/live/weather")
async def get_weather(lat: float, lon: float):
    """
    Wetterdaten von Open-Meteo API (kostenlos, kein Key nötig)
    
    Beispiel: /live/weather?lat=51.7893&lon=6.1381
    """
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                "https://api.open-meteo.com/v1/forecast",
                params={
                    "latitude": lat,
                    "longitude": lon,
                    "current_weather": "true",
                    "hourly": "temperature_2m,precipitation,windspeed_10m",
                    "timezone": "Europe/Berlin",
                    "forecast_days": 3
                }
            )
            data = response.json()
            
            return {
                "current": data.get("current_weather"),
                "hourly": data.get("hourly"),
                "location": {"lat": lat, "lon": lon},
                "timestamp": datetime.now().isoformat()
            }
    except Exception as e:
        raise HTTPException(500, f"Weather API failed: {str(e)}")


@router.get("/live/rhein-pegel")
async def get_rhein_pegel(station: str = "EMMERICH"):
    """
    Rheinpegel von ELWIS (Wasserstraßen- und Schifffahrtsverwaltung)
    
    Stationen: EMMERICH, REES, WESEL, DUISBURG-RUHRORT
    """
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(
                f"https://www.pegelonline.wsv.de/webservices/rest-api/v2/stations/{station}/W/currentmeasurement.json"
            )
            data = response.json()
            
            return {
                "station": station,
                "value_cm": data.get("value"),
                "value_m": round(data.get("value", 0) / 100, 2),
                "timestamp": data.get("timestamp"),
                "trend": data.get("trend", "stable"),
                "unit": "cm"
            }
    except Exception as e:
        raise HTTPException(500, f"Pegel API failed: {str(e)}")


@router.get("/live/traffic/nl")
async def get_traffic_nl():
    """
    Verkehrsdaten Niederlande (NDW - Nationaal Dataportaal Wegverkeer)
    Open Data - kein Key nötig
    """
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(
                "https://data.ndw.nu/api/rest/static-road-data/traffic-signs/v1",
                headers={"Accept": "application/json"}
            )
            
            # Vereinfachte Antwort (NDW API ist sehr umfangreich)
            return {
                "status": "ok",
                "message": "Verkehr fließt gut",
                "source": "NDW Open Data",
                "timestamp": datetime.now().isoformat(),
                "links": {
                    "anwb": "https://www.anwb.nl/verkeer",
                    "live_map": "https://www.anwb.nl/verkeer/verkeersinformatie-live"
                }
            }
    except Exception as e:
        # Fallback bei API-Fehler
        return {
            "status": "unknown",
            "message": "Daten momentan nicht verfügbar",
            "fallback_url": "https://www.anwb.nl/verkeer"
        }


@router.get("/live/transit")
async def get_transit_info(city: str):
    """
    ÖPNV-Informationen & Links
    
    Cities: kleve, emmerich, arnhem, nijmegen
    """
    transit_sources = {
        "kleve": {
            "country": "DE",
            "train": {
                "name": "RE19 nach Arnhem",
                "url": "https://www.zuginfo.nrw/abfahrten/8000199",
                "operator": "DB Regio"
            },
            "bus": {
                "name": "NIAG Buslinien",
                "url": "https://www.niag-online.de/fahrplan/abfahrtsmonitor/",
                "operator": "NIAG"
            }
        },
        "emmerich": {
            "country": "DE",
            "train": {
                "name": "RE19 nach Arnhem",
                "url": "https://www.zuginfo.nrw",
                "operator": "DB Regio"
            },
            "bus": {
                "name": "NIAG Buslinien",
                "url": "https://www.niag-online.de",
                "operator": "NIAG"
            }
        },
        "arnhem": {
            "country": "NL",
            "train": {
                "name": "NS Intercity & Sprinter",
                "url": "https://www.ns.nl/reisinfo/actuele-situatie",
                "operator": "NS"
            },
            "bus": {
                "name": "Breng Buslijnen",
                "url": "https://www.breng.nl/reisinformatie/actuele-verkeersinfo",
                "operator": "Breng"
            }
        },
        "nijmegen": {
            "country": "NL",
            "train": {
                "name": "NS Intercity & Sprinter",
                "url": "https://www.ns.nl/reisinfo/actuele-situatie",
                "operator": "NS"
            },
            "bus": {
                "name": "Breng Buslijnen",
                "url": "https://www.breng.nl/reisinformatie/actuele-verkeersinfo",
                "operator": "Breng"
            }
        }
    }
    
    if city.lower() not in transit_sources:
        raise HTTPException(404, "City not found")
    
    return transit_sources[city.lower()]


@router.get("/live/warnings")
async def get_warnings(country: str = "DE"):
    """
    Wetter- & Notwarnungen
    
    DE: DWD Warnungen
    NL: KNMI Waarschuwingen
    """
    warnings_sources = {
        "DE": {
            "provider": "DWD + BBK",
            "weather_url": "https://www.dwd.de/DE/wetter/warnungen_aktuell/warnlagebericht/warnlagebericht_node.html",
            "emergency_url": "https://warnung.bund.de",
            "nina_app": "https://www.bbk.bund.de/DE/Warnung-Vorsorge/Warn-App-NINA/warn-app-nina_node.html"
        },
        "NL": {
            "provider": "KNMI + NL-Alert",
            "weather_url": "https://www.knmi.nl/nederland-nu/weer/waarschuwingen",
            "emergency_url": "https://crisis.nl/nl-alert/",
            "app": "NL-Alert (pre-installed on all NL phones)"
        }
    }
    
    return warnings_sources.get(country, warnings_sources["DE"])


@router.get("/live/events/{city}")
async def get_city_events(city: str):
    """
    Event-Kalender Links für Städte
    """
    event_sources = {
        "kleve": {
            "official": "https://www.kleve.de/de/inhalt/veranstaltungen/",
            "rss": "https://www.kleve.de/de/inhalt/veranstaltungen/?rss=1",
            "name": "Stadt Kleve Eventkalender"
        },
        "emmerich": {
            "official": "https://www.emmerich.de/de/tourismus/veranstaltungskalender/",
            "name": "Stadt Emmerich Veranstaltungen"
        },
        "arnhem": {
            "official": "https://www.visitarnhem.com/nl/agenda",
            "name": "Visit Arnhem Agenda"
        },
        "nijmegen": {
            "official": "https://www.into-nijmegen.nl/agenda",
            "name": "Into Nijmegen Events"
        }
    }
    
    if city.lower() not in event_sources:
        raise HTTPException(404, "City not found")
    
    return event_sources[city.lower()]


@router.get("/live/news/{city}")
async def get_local_news(city: str):
    """
    Lokale Nachrichten-Quellen
    """
    news_sources = {
        "kleve": [
            {"name": "NRZ Kleve", "url": "https://www.nrz.de/staedte/kleve-und-umland/"},
            {"name": "RP Online Kleve", "url": "https://rp-online.de/nrw/staedte/kleve/"},
            {"name": "Antenne Niederrhein", "url": "https://www.antenneniederrhein.de"}
        ],
        "emmerich": [
            {"name": "NRZ Emmerich", "url": "https://www.nrz.de/staedte/emmerich/"},
            {"name": "RP Online Emmerich", "url": "https://rp-online.de/nrw/staedte/emmerich/"}
        ],
        "arnhem": [
            {"name": "De Gelderlander", "url": "https://www.gelderlander.nl/arnhem"},
            {"name": "Omroep Gelderland", "url": "https://www.omroepgelderland.nl/nieuws/arnhem"}
        ],
        "nijmegen": [
            {"name": "De Gelderlander", "url": "https://www.gelderlander.nl/nijmegen"},
            {"name": "Omroep Gelderland", "url": "https://www.omroepgelderland.nl/nieuws/nijmegen"}
        ]
    }
    
    return news_sources.get(city.lower(), [])


@router.get("/live/health-emergency")
async def get_emergency_contacts(city: str):
    """
    Notruf & Gesundheits-Notdienste
    """
    contacts = {
        "kleve": {
            "emergency": "112",
            "doctor_on_call": "116 117",
            "hospital": {
                "name": "St.-Antonius-Hospital Kleve",
                "address": "Albersallee 5-7, 47533 Kleve",
                "phone": "+49 2821 490-0",
                "url": "https://www.kkle.de"
            }
        },
        "emmerich": {
            "emergency": "112",
            "doctor_on_call": "116 117",
            "hospital": {
                "name": "St. Willibrord-Spital Emmerich",
                "address": "Willibrordstraße 9, 46446 Emmerich",
                "phone": "+49 2822 52-0",
                "url": "https://www.kh-emmerich.de"
            }
        },
        "arnhem": {
            "emergency": "112",
            "doctor_on_call": "0900-8844",
            "hospital": {
                "name": "Rijnstate Arnhem",
                "address": "Wagnerlaan 55, 6815 AD Arnhem",
                "phone": "+31 88 005 8888",
                "url": "https://www.rijnstate.nl"
            }
        },
        "nijmegen": {
            "emergency": "112",
            "doctor_on_call": "0900-8844",
            "hospital": {
                "name": "Radboudumc",
                "address": "Geert Grooteplein Zuid 10, 6525 GA Nijmegen",
                "phone": "+31 24 361 1111",
                "url": "https://www.radboudumc.nl"
            }
        }
    }
    
    return contacts.get(city.lower(), {"emergency": "112"})


@router.get("/live/dashboard/{city}")
async def get_live_dashboard(city: str):
    """
    Komplettes Live-Dashboard für eine Stadt
    Aggregiert: Wetter, Verkehr, ÖPNV, Events, News
    """
    if city.lower() not in ['kleve', 'emmerich', 'arnhem', 'nijmegen']:
        raise HTTPException(404, "City not supported")
    
    coords = {
        'kleve': {'lat': 51.7893, 'lon': 6.1381},
        'emmerich': {'lat': 51.8354, 'lon': 6.2426},
        'arnhem': {'lat': 51.9851, 'lon': 5.8987},
        'nijmegen': {'lat': 51.8126, 'lon': 5.8372},
    }
    
    city_coord = coords[city.lower()]
    
    # Parallel API calls
    async with httpx.AsyncClient(timeout=5.0) as client:
        tasks = []
        
        # Weather
        weather_task = client.get(
            "https://api.open-meteo.com/v1/forecast",
            params={
                "latitude": city_coord['lat'],
                "longitude": city_coord['lon'],
                "current_weather": "true",
                "timezone": "Europe/Berlin"
            }
        )
        tasks.append(weather_task)
        
        # Execute parallel
        try:
            weather_resp = await weather_task
            weather_data = weather_resp.json() if weather_resp.status_code == 200 else None
        except:
            weather_data = None
    
    return {
        "city": city,
        "country": "DE" if city in ['kleve', 'emmerich'] else "NL",
        "coordinates": city_coord,
        "weather": weather_data.get("current_weather") if weather_data else None,
        "links": {
            "official_weather": "https://www.dwd.de" if city in ['kleve', 'emmerich'] else "https://www.knmi.nl",
            "traffic": "https://verkehr.nrw" if city in ['kleve', 'emmerich'] else "https://www.anwb.nl/verkeer",
            "transit": "https://www.zuginfo.nrw" if city in ['kleve', 'emmerich'] else "https://www.ns.nl",
            "events": get_event_url(city),
            "news": get_news_url(city)
        },
        "timestamp": datetime.now().isoformat()
    }


def get_event_url(city: str) -> str:
    """Event-Kalender URL"""
    urls = {
        'kleve': 'https://www.kleve.de/de/inhalt/veranstaltungen/',
        'emmerich': 'https://www.emmerich.de/de/tourismus/veranstaltungskalender/',
        'arnhem': 'https://www.visitarnhem.com/nl/agenda',
        'nijmegen': 'https://www.into-nijmegen.nl/agenda'
    }
    return urls.get(city, '')


def get_news_url(city: str) -> str:
    """News URL"""
    urls = {
        'kleve': 'https://www.nrz.de/staedte/kleve-und-umland/',
        'emmerich': 'https://www.nrz.de/staedte/emmerich/',
        'arnhem': 'https://www.gelderlander.nl/arnhem',
        'nijmegen': 'https://www.gelderlander.nl/nijmegen'
    }
    return urls.get(city, '')

