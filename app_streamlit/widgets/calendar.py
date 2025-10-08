"""
Event-Kalender Widget für KEAN Spaceship UI
Monats-/Wochen-/Listen-Ansicht mit iCal-Export
"""
import streamlit as st
import pandas as pd
from datetime import datetime, timedelta
import calendar
import requests
from typing import List, Dict

def fetch_events(api_url: str = "http://localhost:8000") -> List[Dict]:
    """Holt Events von API"""
    try:
        response = requests.get(f"{api_url}/events")
        if response.status_code == 200:
            return response.json()
        return []
    except:
        return []

def generate_calendar_month(year: int, month: int, events: List[Dict]) -> pd.DataFrame:
    """Generiert Monats-Kalender als DataFrame"""
    # Monatstage
    cal = calendar.monthcalendar(year, month)
    
    # Event-Counts pro Tag
    event_counts = {}
    for event in events:
        event_date = datetime.fromisoformat(event["date"])
        if event_date.year == year and event_date.month == month:
            day = event_date.day
            event_counts[day] = event_counts.get(day, 0) + 1
    
    # DataFrame mit Wochen als Zeilen
    rows = []
    for week in cal:
        row = []
        for day in week:
            if day == 0:
                row.append("")
            else:
                count = event_counts.get(day, 0)
                if count > 0:
                    row.append(f"**{day}** 🗓️×{count}")
                else:
                    row.append(str(day))
        rows.append(row)
    
    return pd.DataFrame(rows, columns=["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"])

def render_calendar_widget():
    """Rendert interaktiven Kalender"""
    st.subheader("📅 Event-Kalender")
    
    # Controls
    col1, col2, col3 = st.columns([2, 2, 1])
    
    with col1:
        view_mode = st.selectbox("Ansicht", ["Monat", "Woche", "Liste"], key="cal_view")
    
    with col2:
        # Month Selector
        now = datetime.now()
        months = [f"{now.year}-{m:02d}" for m in range(1, 13)]
        current_month = f"{now.year}-{now.month:02d}"
        selected_month = st.selectbox("Monat", months, index=months.index(current_month), key="cal_month")
    
    with col3:
        export_btn = st.button("📥 iCal", key="cal_export")
    
    # Fetch Events
    events = fetch_events()
    
    # Filter events for selected month
    year, month = map(int, selected_month.split("-"))
    month_events = [
        e for e in events
        if datetime.fromisoformat(e["date"]).year == year
        and datetime.fromisoformat(e["date"]).month == month
    ]
    
    # Views
    if view_mode == "Monat":
        cal_df = generate_calendar_month(year, month, events)
        st.dataframe(cal_df, use_container_width=True)
        
        # Event-Liste darunter
        if month_events:
            st.markdown(f"**{len(month_events)} Events in {calendar.month_name[month]}:**")
            for event in sorted(month_events, key=lambda e: e["date"]):
                date = datetime.fromisoformat(event["date"]).strftime("%d.%m.%Y")
                st.markdown(f"- **{date}** – {event['title']} ({event['location']})")
        else:
            st.info("Keine Events in diesem Monat")
    
    elif view_mode == "Woche":
        # Week view (current week)
        today = datetime.now()
        start_of_week = today - timedelta(days=today.weekday())
        week_dates = [start_of_week + timedelta(days=i) for i in range(7)]
        
        week_events = [
            e for e in events
            if datetime.fromisoformat(e["date"]).date() in [d.date() for d in week_dates]
        ]
        
        for day in week_dates:
            day_name = day.strftime("%A, %d.%m.%Y")
            day_events = [e for e in week_events if datetime.fromisoformat(e["date"]).date() == day.date()]
            
            if day_events:
                st.markdown(f"### {day_name}")
                for event in day_events:
                    st.markdown(f"**{event['title']}** – {event['location']} ({event['category']})")
            else:
                st.markdown(f"### {day_name}")
                st.caption("Keine Events")
    
    else:  # Liste
        if month_events:
            for event in sorted(month_events, key=lambda e: e["date"]):
                date = datetime.fromisoformat(event["date"]).strftime("%d.%m.%Y")
                with st.expander(f"{date} – {event['title']}"):
                    st.write(f"**Ort:** {event['location']}")
                    st.write(f"**Kategorie:** {event['category']}")
                    st.write(f"**Stakeholders:** {', '.join(event.get('stakeholders', []))}")
                    if event.get("description"):
                        st.write(f"**Beschreibung:** {event['description']}")
                    if event.get("url"):
                        st.markdown(f"[🔗 Mehr Info]({event['url']})")
        else:
            st.info("Keine Events gefunden")
    
    # iCal Export
    if export_btn:
        ical_content = generate_ical(month_events)
        st.download_button(
            label="📥 Download KEAN.ics",
            data=ical_content,
            file_name=f"kean_events_{selected_month}.ics",
            mime="text/calendar"
        )

def generate_ical(events: List[Dict]) -> str:
    """Generiert iCal-Datei (.ics)"""
    ical = """BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//KEAN//Event Calendar//EN
CALSCALE:GREGORIAN
METHOD:PUBLISH
X-WR-CALNAME:KEAN Events
X-WR-TIMEZONE:Europe/Amsterdam
"""
    
    for event in events:
        date = datetime.fromisoformat(event["date"]).strftime("%Y%m%d")
        uid = f"{event['id']}@kean.example"
        
        ical += f"""BEGIN:VEVENT
UID:{uid}
DTSTAMP:{datetime.now().strftime('%Y%m%dT%H%M%SZ')}
DTSTART;VALUE=DATE:{date}
SUMMARY:{event['title']}
LOCATION:{event['location']}
DESCRIPTION:{event.get('description', event['category'])}
CATEGORIES:{event['category']}
STATUS:CONFIRMED
END:VEVENT
"""
    
    ical += "END:VCALENDAR"
    return ical


