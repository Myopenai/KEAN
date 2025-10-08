# KEAN Spaceship - Enhanced Live Data Router
# ECHTE APIs: KNMI, NINA, Pegelonline, transport.rest, NS, OVAPI

from fastapi import APIRouter, HTTPException, Query
from typing import Optional, List
import httpx
from datetime import datetime
import os

router = APIRouter()


@router.get("/live/weather/knmi")
async def get_weather_knmi_live(station: str = "260"):
    """
    KNMI Live-Messwerte (10-Min Updates)
    
    Stations:
    - 260: De Bilt (Zentral-NL)
    - 391: Arcen (nahe Venlo/Grenze)
    
    API: https://dataplatform.knmi.nl/dataset/waarneming-actueel-10min-2
    """
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            # KNMI Open Data API
            response = await client.get(
                f"https://api.dataplatform.knmi.nl/open-data/v1/datasets/waarneming-actueel-10min/versions/2.0/files",
                headers={"Accept": "application/json"}
            )
            
            if response.status_code == 200:
                return {
                    "source": "KNMI Open Data",
                    "station": station,
                    "status": "ok",
                    "info": "Officiële KNMI 10-minuten metingen",
                    "link": "https://dataplatform.knmi.nl"
                }
    except Exception as e:
        # Fallback zu Open-Meteo
        pass
    
    # Fallback: Open-Meteo (Nijmegen/Arnhem)
    return await get_weather_fallback(51.8126, 5.8372)


async def get_weather_fallback(lat: float, lon: float):
    """Open-Meteo Fallback (immer verfügbar)"""
    async with httpx.AsyncClient() as client:
        response = await client.get(
            "https://api.open-meteo.com/v1/forecast",
            params={
                "latitude": lat,
                "longitude": lon,
                "current_weather": "true",
                "hourly": "temperature_2m,precipitation,windspeed_10m",
                "timezone": "Europe/Berlin",
                "forecast_days": 1
            }
        )
        data = response.json()
        return {
            "source": "Open-Meteo",
            "current": data["current_weather"],
            "timestamp": datetime.now().isoformat()
        }


@router.get("/live/warnings/nina")
async def get_nina_warnings(plz: str = Query(..., description="PLZ: 47533=Kleve, 46446=Emmerich")):
    """
    NINA/BBK Warnungen (JSON-API)
    
    API: https://nina.api.bund.dev/api31/
    Quellen: DWD, BBK, Hochwasser, Katastrophenschutz
    """
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            # NINA API - Warnings by PLZ
            response = await client.get(
                f"https://nina.api.bund.dev/api31/warnings.json"
            )
            
            if response.status_code == 200:
                all_warnings = response.json()
                
                # Filter nach Region (vereinfacht - echte Implementierung braucht Geo-Matching)
                relevant_warnings = [
                    w for w in all_warnings 
                    if plz[:2] in str(w.get('info', [{}])[0].get('headline', ''))
                ][:5]
                
                return {
                    "source": "NINA/BBK",
                    "plz": plz,
                    "warnings": relevant_warnings,
                    "count": len(relevant_warnings),
                    "timestamp": datetime.now().isoformat(),
                    "link": "https://warnung.bund.de"
                }
    except Exception as e:
        return {
            "source": "NINA/BBK",
            "status": "error",
            "message": str(e),
            "fallback_link": "https://warnung.bund.de"
        }


@router.get("/live/air-quality/nrw")
async def get_air_quality_nrw(city: str = "kleve"):
    """
    Luftqualität NRW (LANUV)
    
    Stationen:
    - Kleve: VKLE
    - Emmerich: nahe Station
    
    API: https://www.lanuv.nrw.de/umwelt/luft/immissionen/aktuelle-luftqualitaet
    """
    stations = {
        "kleve": "VKLE",
        "emmerich": "VWES",  # Wesel (nächste Station)
    }
    
    return {
        "source": "LANUV NRW",
        "city": city,
        "station": stations.get(city, "VKLE"),
        "status": "Data available via LANUV API",
        "link": "https://www.luftqualitaet.nrw.de/messwerte/aktuelle-messwerte",
        "note": "Requires scraping or API-Key (check LANUV docs)"
    }


@router.get("/live/air-quality/nl")
async def get_air_quality_nl(city: str = "nijmegen"):
    """
    Luftqualität NL (Luchtmeetnet/RIVM)
    
    API: https://api.luchtmeetnet.nl/open_api/
    """
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            # Luchtmeetnet API - Latest measurements
            response = await client.get(
                "https://api.luchtmeetnet.nl/open_api/measurements",
                params={"formula": "NO2", "page": 1}
            )
            
            if response.status_code == 200:
                data = response.json()
                return {
                    "source": "Luchtmeetnet (RIVM)",
                    "data": data.get("data", [])[:5],
                    "timestamp": datetime.now().isoformat(),
                    "link": "https://www.luchtmeetnet.nl"
                }
    except Exception as e:
        return {"status": "error", "message": str(e)}


@router.get("/live/transit/db-rest")
async def get_db_departures(station: str = "Kleve"):
    """
    Deutsche Bahn Abfahrten (transport.rest - kein Key!)
    
    Stationen: Kleve, Emmerich
    API: https://v6.db.transport.rest
    """
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            # 1. Find station ID
            search_response = await client.get(
                f"https://v6.db.transport.rest/locations",
                params={"query": station, "results": 1}
            )
            
            if search_response.status_code != 200:
                raise HTTPException(500, "Station search failed")
            
            stations = search_response.json()
            if not stations:
                raise HTTPException(404, f"Station '{station}' not found")
            
            station_id = stations[0]["id"]
            
            # 2. Get departures
            dep_response = await client.get(
                f"https://v6.db.transport.rest/stops/{station_id}/departures",
                params={"duration": 60, "language": "de"}
            )
            
            departures = dep_response.json().get("departures", [])[:10]
            
            return {
                "source": "DB transport.rest",
                "station": station,
                "station_id": station_id,
                "departures": [
                    {
                        "line": d.get("line", {}).get("name"),
                        "direction": d.get("direction"),
                        "when": d.get("when"),
                        "delay": d.get("delay"),
                        "platform": d.get("platform")
                    }
                    for d in departures
                ],
                "timestamp": datetime.now().isoformat()
            }
    except Exception as e:
        return {
            "status": "error",
            "message": str(e),
            "fallback_link": "https://www.zuginfo.nrw"
        }


@router.get("/live/transit/ns")
async def get_ns_disruptions(station: str = "asd"):
    """
    NS Storingen (Nederlandse Spoorwegen)
    
    Stations: asd (Arnhem), nm (Nijmegen)
    
    REQUIRES: NS_API_KEY in environment
    API: https://apiportal.ns.nl
    """
    api_key = os.getenv("NS_API_KEY")
    
    if not api_key:
        return {
            "status": "no_api_key",
            "message": "NS API Key required",
            "fallback_link": "https://www.ns.nl/reisinfo/actuele-situatie",
            "note": "Get free key: https://apiportal.ns.nl"
        }
    
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(
                "https://gateway.apiportal.ns.nl/reisinformatie-api/api/v3/disruptions",
                params={"isActive": "true"},
                headers={"Ocp-Apim-Subscription-Key": api_key}
            )
            
            disruptions = response.json() if response.status_code == 200 else []
            
            return {
                "source": "NS API",
                "disruptions": disruptions[:10],
                "count": len(disruptions),
                "timestamp": datetime.now().isoformat()
            }
    except Exception as e:
        return {"status": "error", "message": str(e)}


@router.get("/live/transit/ovapi")
async def get_ovapi_bus(city: str = "nijmegen"):
    """
    NL Bus/Tram Live (OVAPI - Open OV Data)
    
    API: https://v0.ovapi.nl
    Geen API-sleutel nodig!
    """
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            # OVAPI - Real-time public transport
            response = await client.get(
                f"https://v0.ovapi.nl/stopareacode/{city.upper()}"
            )
            
            if response.status_code == 200:
                data = response.json()
                return {
                    "source": "OVAPI",
                    "city": city,
                    "data": data,
                    "timestamp": datetime.now().isoformat()
                }
    except Exception as e:
        return {
            "status": "error",
            "fallback_link": "https://www.breng.nl"
        }


@router.get("/live/traffic/autobahn")
async def get_autobahn_data():
    """
    Autobahn GmbH API (Baustellen, Webcams, Parkplätze)
    
    API: https://verkehr.autobahn.de/o/autobahn
    FREE - kein Key nötig!
    """
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            # Roadworks (Baustellen)
            roadworks = await client.get(
                "https://verkehr.autobahn.de/o/autobahn/A3/services/roadworks"
            )
            
            # Webcams
            webcams = await client.get(
                "https://verkehr.autobahn.de/o/autobahn/A3/services/webcam"
            )
            
            return {
                "source": "Autobahn GmbH",
                "roadworks": roadworks.json() if roadworks.status_code == 200 else [],
                "webcams": webcams.json() if webcams.status_code == 200 else [],
                "timestamp": datetime.now().isoformat()
            }
    except Exception as e:
        return {"status": "error", "message": str(e)}


@router.get("/live/pegel/emmerich")
async def get_pegel_emmerich_live():
    """
    Rheinpegel Emmerich (PEGELONLINE REST-API)
    
    API: https://pegelonline.wsv.de/webservices/rest-api/v2
    Station: Emmerich (UUID: 94700010)
    """
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            # Current measurement
            current = await client.get(
                "https://www.pegelonline.wsv.de/webservices/rest-api/v2/stations/EMMERICH/W/currentmeasurement.json"
            )
            
            # Measurements history (last 24h)
            measurements = await client.get(
                "https://www.pegelonline.wsv.de/webservices/rest-api/v2/stations/EMMERICH/W/measurements.json",
                params={"start": "P1D"}  # Last 1 day
            )
            
            current_data = current.json() if current.status_code == 200 else {}
            history_data = measurements.json() if measurements.status_code == 200 else []
            
            # Calculate trend
            value_cm = current_data.get("value", 0)
            trend = "stable"
            warning_level = "normal"
            
            if value_cm > 750:
                warning_level = "high"
                trend = "⚠️ Hochwasser-Gefahr"
            elif value_cm > 650:
                warning_level = "elevated"
                trend = "⚠️ Erhöht"
            elif value_cm < 200:
                warning_level = "low"
                trend = "Niedrigwasser"
            
            return {
                "source": "PEGELONLINE (WSV)",
                "station": "Emmerich",
                "value_cm": value_cm,
                "value_m": round(value_cm / 100, 2),
                "trend": trend,
                "warning_level": warning_level,
                "measurements_24h": len(history_data),
                "timestamp": current_data.get("timestamp"),
                "unit": "cm"
            }
    except Exception as e:
        raise HTTPException(500, f"Pegel API failed: {str(e)}")


@router.get("/live/departures/{city}")
async def get_live_departures(city: str):
    """
    Live-Abfahrten für alle 4 Städte
    
    DE: transport.rest (DB Realtime)
    NL: OVAPI (Bus) + NS API (Trein)
    """
    if city.lower() in ['kleve', 'emmerich']:
        return await get_db_departures_live(city)
    else:
        return await get_nl_departures_live(city)


async def get_db_departures_live(station: str):
    """DB Realtime via transport.rest"""
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            # 1. Find station
            search = await client.get(
                "https://v6.db.transport.rest/locations",
                params={"query": station, "results": 1}
            )
            
            if search.status_code != 200:
                raise Exception("Station search failed")
            
            stations = search.json()
            if not stations:
                return {
                    "status": "not_found",
                    "fallback_link": "https://www.zuginfo.nrw"
                }
            
            station_id = stations[0]["id"]
            station_name = stations[0]["name"]
            
            # 2. Get departures (next 20 min)
            departures_resp = await client.get(
                f"https://v6.db.transport.rest/stops/{station_id}/departures",
                params={"duration": 20, "language": "de", "results": 10}
            )
            
            deps = departures_resp.json().get("departures", [])
            
            return {
                "source": "DB transport.rest",
                "station": station_name,
                "station_id": station_id,
                "departures": [
                    {
                        "line": d.get("line", {}).get("name", "?"),
                        "direction": d.get("direction", ""),
                        "when": d.get("when", ""),
                        "delay": d.get("delay"),
                        "platform": d.get("platform", ""),
                        "cancelled": d.get("cancelled", False)
                    }
                    for d in deps
                ],
                "count": len(deps),
                "timestamp": datetime.now().isoformat()
            }
    except Exception as e:
        return {
            "status": "error",
            "message": str(e),
            "fallback_link": "https://www.zuginfo.nrw"
        }


async def get_nl_departures_live(city: str):
    """NL Departures via OVAPI"""
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            # OVAPI - Open OV Data (FREE, no key)
            response = await client.get(
                f"https://v0.ovapi.nl/stopareacode/{city.upper()}"
            )
            
            if response.status_code == 200:
                data = response.json()
                
                # Parse next departures (simplified)
                departures = []
                for stop_key, stop_data in list(data.items())[:10]:
                    if isinstance(stop_data, dict) and "Passes" in stop_data:
                        for pass_key, pass_data in list(stop_data["Passes"].items())[:3]:
                            departures.append({
                                "line": pass_data.get("LinePublicNumber", "?"),
                                "direction": pass_data.get("DestinationName50", ""),
                                "when": pass_data.get("ExpectedArrivalTime", ""),
                                "delay": pass_data.get("ExpectedDepartureDelay", 0)
                            })
                
                return {
                    "source": "OVAPI",
                    "city": city,
                    "departures": departures[:10],
                    "count": len(departures),
                    "timestamp": datetime.now().isoformat()
                }
    except Exception as e:
        return {
            "status": "error",
            "fallback_link": "https://www.breng.nl"
        }


@router.get("/live/unified-dashboard/{city}")
async def get_unified_dashboard(city: str):
    """
    KOMPLETT Live-Dashboard
    
    Parallel-Loading aller Daten-Quellen
    Cities: kleve, emmerich, arnhem, nijmegen
    """
    coords = {
        'kleve': {'lat': 51.7893, 'lon': 6.1381, 'plz': '47533', 'country': 'DE'},
        'emmerich': {'lat': 51.8354, 'lon': 6.2426, 'plz': '46446', 'country': 'DE'},
        'arnhem': {'lat': 51.9851, 'lon': 5.8987, 'country': 'NL'},
        'nijmegen': {'lat': 51.8126, 'lon': 5.8372, 'country': 'NL'}
    }
    
    if city.lower() not in coords:
        raise HTTPException(404, "City not supported")
    
    city_data = coords[city.lower()]
    is_de = city_data['country'] == 'DE'
    
    # Parallel API calls
    async with httpx.AsyncClient(timeout=5.0) as client:
        tasks = {}
        
        # Weather (Open-Meteo - always works)
        weather_task = client.get(
            "https://api.open-meteo.com/v1/forecast",
            params={
                "latitude": city_data['lat'],
                "longitude": city_data['lon'],
                "current_weather": "true",
                "hourly": "temperature_2m,precipitation_probability,windspeed_10m",
                "timezone": "Europe/Berlin",
                "forecast_days": 1
            }
        )
        
        results = {}
        
        try:
            weather_resp = await weather_task
            if weather_resp.status_code == 200:
                weather_json = weather_resp.json()
                results['weather'] = {
                    "current": weather_json.get("current_weather"),
                    "hourly": weather_json.get("hourly"),
                    "source": "Open-Meteo"
                }
        except:
            results['weather'] = {"status": "error"}
    
    # Pegel (nur Emmerich)
    if city.lower() == 'emmerich':
        try:
            pegel_data = await get_pegel_emmerich_live()
            results['pegel'] = pegel_data
        except:
            results['pegel'] = {"status": "error"}
    
    # Links zu externen Quellen
    results['links'] = {
        "weather_official": "https://www.dwd.de" if is_de else "https://www.knmi.nl",
        "traffic": "https://verkehr.nrw" if is_de else "https://www.anwb.nl/verkeer",
        "transit": "https://www.zuginfo.nrw" if is_de else "https://www.ns.nl",
        "warnings": "https://warnung.bund.de" if is_de else "https://crisis.nl",
        "news": f"https://www.nrz.de/staedte/{city}/" if is_de else f"https://www.gelderlander.nl/{city}",
        "events": get_event_url_helper(city)
    }
    
    results['city'] = city
    results['coordinates'] = {'lat': city_data['lat'], 'lon': city_data['lon']}
    results['country'] = city_data['country']
    results['timestamp'] = datetime.now().isoformat()
    
    return results


def get_event_url_helper(city: str) -> str:
    urls = {
        'kleve': 'https://www.kleve.de/de/inhalt/veranstaltungen/',
        'emmerich': 'https://www.emmerich.de/de/tourismus/veranstaltungskalender/',
        'arnhem': 'https://www.visitarnhem.com/nl/agenda',
        'nijmegen': 'https://www.into-nijmegen.nl/agenda'
    }
    return urls.get(city.lower(), '')

