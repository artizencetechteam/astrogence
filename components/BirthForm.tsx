"use client";
import { useEffect, useRef, useState } from "react";

interface BirthData {
  name: string;
  gender: string;
  dateTime: string;
  city: string;
  lat: number | null;
  lng: number | null;
}

interface Props {
  onSubmit: (data: BirthData) => void;
}

declare global {
  interface Window {
    google: any;
    initAstrozenceMap: () => void;
  }
}

export default function BirthForm({ onSubmit }: Props) {
  const [name, setName] = useState("");
  const [gender, setGender] = useState("");
  const [dateTime, setDateTime] = useState("");
  const [city, setCity] = useState("");
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const autocompleteRef = useRef<any>(null);
  const mapInitializedRef = useRef(false);

  useEffect(() => {
    loadGoogleMaps();
    return () => {
    
    };
  
  }, []);

  const loadGoogleMaps = () => {
    if (typeof window === "undefined") return;

    if (window.google?.maps) {
      initMap();
      return;
    }

    if (document.getElementById("google-maps-script")) {
      
      window.initAstrozenceMap = initMap;
      return;
    }

    window.initAstrozenceMap = initMap;
    const script = document.createElement("script");
    script.id = "google-maps-script";
    script.src = `https://maps.googleapis.com/maps/api/js?key=AIzaSyBshAujs6NdRWYQzC123RCNTYt82sx9zJw&libraries=places&callback=initAstrozenceMap&loading=async`;
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);
  };

  const initMap = () => {
    if (mapInitializedRef.current || !mapContainerRef.current || !window.google?.maps) return;
    mapInitializedRef.current = true;

    const map = new window.google.maps.Map(mapContainerRef.current, {
      center: { lat: 20.5937, lng: 78.9629 },
      zoom: 5,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false,
    });
    mapRef.current = map;

   
    try {
      const placeAuto = new window.google.maps.places.PlaceAutocompleteElement({
        types: ["(cities)"],
      });
      const inputWrapper = document.getElementById("city-input-wrapper");
      if (inputWrapper) {
        placeAuto.style.width = "100%";
        placeAuto.style.border = "1px solid var(--border)";
        placeAuto.style.borderRadius = "10px";
        placeAuto.style.fontFamily = "inherit";
        inputWrapper.appendChild(placeAuto);

        placeAuto.addEventListener("gmp-placeselect", async (e: any) => {
          const place = e.place;
          await place.fetchFields({ fields: ["location", "formattedAddress", "displayName"] });
          const loc = place.location;
          const locLat = loc.lat();
          const locLng = loc.lng();
          setLat(locLat);
          setLng(locLng);
          setCity(place.formattedAddress || place.displayName);
          map.setCenter({ lat: locLat, lng: locLng });
          map.setZoom(12);
          if (markerRef.current) markerRef.current.setMap(null);
          markerRef.current = new window.google.maps.Marker({
            position: { lat: locLat, lng: locLng }, map,
          });
        });
      }
    } catch {
     
      const input = document.getElementById("city-text-input") as HTMLInputElement;
      if (input) {
        autocompleteRef.current = new window.google.maps.places.Autocomplete(input, { types: ["(cities)"] });
        autocompleteRef.current.addListener("place_changed", () => {
          const place = autocompleteRef.current.getPlace();
          if (!place.geometry) return;
          const loc = place.geometry.location;
          setLat(loc.lat()); setLng(loc.lng());
          setCity(place.formatted_address || place.name);
          map.setCenter(loc); map.setZoom(12);
          if (markerRef.current) markerRef.current.setMap(null);
          markerRef.current = new window.google.maps.Marker({ position: loc, map });
        });
      }
    }

    map.addListener("click", (e: any) => {
      const pos = e.latLng;
      setLat(pos.lat()); setLng(pos.lng());
      if (markerRef.current) markerRef.current.setMap(null);
      markerRef.current = new window.google.maps.Marker({ position: pos, map });
    });
  };

  const handleSubmit = () => {
    if (!name || !gender || !dateTime) return;
    onSubmit({ name, gender, dateTime, city, lat, lng });
  };

  const inputStyle: React.CSSProperties = {
    width: "100%", padding: "10px 14px", borderRadius: 10, border: "1px solid var(--border)",
    fontSize: 14, outline: "none", background: "#fff", color: "var(--charcoal)", fontFamily: "inherit",
  };

  return (
    <div style={{
      background: "#fff", borderRadius: 16, padding: "20px 24px",
      boxShadow: "0 4px 24px rgba(232,115,42,0.08)", border: "1px solid var(--border)",
      maxWidth: 420, marginLeft: "auto",
    }}>
      <div style={{ marginBottom: 14 }}>
        <label style={{ fontSize: 13, fontWeight: 500, color: "var(--muted)", display: "block", marginBottom: 6 }}>Name</label>
        <input style={inputStyle} placeholder="Your full name" value={name} onChange={e => setName(e.target.value)} />
      </div>

      <div style={{ marginBottom: 14 }}>
        <label style={{ fontSize: 13, fontWeight: 500, color: "var(--muted)", display: "block", marginBottom: 6 }}>Gender</label>
        <div style={{ display: "flex", gap: 8 }}>
          {["Male", "Female", "Other"].map(g => (
            <button key={g} onClick={() => setGender(g)} style={{
              flex: 1, padding: "8px 0", borderRadius: 8, border: "1px solid",
              borderColor: gender === g ? "var(--saffron)" : "var(--border)",
              background: gender === g ? "var(--saffron-pale)" : "#fff",
              color: gender === g ? "var(--saffron)" : "var(--muted)",
              fontSize: 13, fontWeight: 500, cursor: "pointer", transition: "all 0.2s", fontFamily: "inherit",
            }}>{g}</button>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: 14 }}>
        <label style={{ fontSize: 13, fontWeight: 500, color: "var(--muted)", display: "block", marginBottom: 6 }}>Date & Time of Birth</label>
        <input type="datetime-local" style={inputStyle} value={dateTime} onChange={e => setDateTime(e.target.value)} />
      </div>

      <div style={{ marginBottom: 10 }}>
        <label style={{ fontSize: 13, fontWeight: 500, color: "var(--muted)", display: "block", marginBottom: 6 }}>Birthplace</label>
        <div id="city-input-wrapper" style={{ position: "relative" }}>
          <input
            id="city-text-input"
            style={{ ...inputStyle, paddingLeft: 36 }}
            placeholder="📍 City, Country..."
            value={city}
            onChange={e => setCity(e.target.value)}
          />
        </div>
      </div>

     
      <div style={{ marginBottom: 16, borderRadius: 12, overflow: "hidden", border: "1px solid var(--border)", height: 200, background: "#f0ede8" }}>
        <div ref={mapContainerRef} style={{ width: "100%", height: "100%" }} />
      </div>

      <button onClick={handleSubmit} style={{
        width: "100%", padding: "12px", borderRadius: 12, border: "none",
        background: name && gender && dateTime
          ? "linear-gradient(135deg, var(--saffron), var(--gold))"
          : "var(--border)",
        color: name && gender && dateTime ? "#fff" : "var(--muted)",
        fontSize: 14, fontWeight: 500, cursor: name && gender && dateTime ? "pointer" : "not-allowed",
        transition: "all 0.2s", fontFamily: "inherit",
      }}>
        ✦ Generate My Kundli
      </button>
    </div>
  );
}
