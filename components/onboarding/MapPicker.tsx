"use client";

import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Search, MapPin, Loader2 } from "lucide-react";

// Fix for default marker icons in Leaflet
const icon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

interface MapPickerProps {
  onLocationSelect: (lat: number, lng: number) => void;
  initialLat?: number;
  initialLng?: number;
}

function ChangeView({ center }: { center: [number, number] }) {
  const map = useMap();
  map.setView(center, map.getZoom());
  return null;
}

function LocationMarker({ onLocationSelect, position }: { onLocationSelect: (lat: number, lng: number) => void, position: [number, number] | null }) {
  useMapEvents({
    click(e) {
      onLocationSelect(e.latlng.lat, e.latlng.lng);
    },
  });

  return position === null ? null : (
    <Marker position={position} icon={icon} />
  );
}

export default function MapPicker({ onLocationSelect, initialLat = 20.5937, initialLng = 78.9629 }: MapPickerProps) {
  const [position, setPosition] = useState<[number, number]>([initialLat, initialLng]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searching, setSearching] = useState(false);

  // Auto-locate user on mount
  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition((pos) => {
        const p: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        setPosition(p);
        onLocationSelect(p[0], p[1]);
      });
    }
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    
    setSearching(true);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}`);
      const data = await res.json();
      if (data && data.length > 0) {
        const { lat, lon } = data[0];
        const newPos: [number, number] = [parseFloat(lat), parseFloat(lon)];
        setPosition(newPos);
        onLocationSelect(newPos[0], newPos[1]);
      }
    } catch (err) {
      console.error("Geocoding error:", err);
    } finally {
      setSearching(false);
    }
  };

  const handleSelect = (lat: number, lng: number) => {
    setPosition([lat, lng]);
    onLocationSelect(lat, lng);
  };

  return (
    <div className="space-y-4">
      <div className="relative group">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 group-focus-within:text-[#00BC7D] transition-colors w-5 h-5" />
        <input 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleSearch(e as any);
            }
          }}
          placeholder="Search for a location..." 
          className="w-full h-12 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl pl-11 pr-4 text-sm focus:border-[#00BC7D] focus:ring-4 focus:ring-[#00BC7D]/10 transition-all outline-none"
        />
        <button 
          type="button"
          onClick={handleSearch as any}
          disabled={searching}
          className="absolute right-1.5 top-1.5 h-9 px-4 bg-zinc-900 dark:bg-[#00BC7D] text-white rounded-lg text-sm font-semibold hover:opacity-90 transition-all flex items-center gap-2"
        >
          {searching ? <Loader2 size={16} className="animate-spin" /> : "Search"}
        </button>
      </div>

      <div className="h-[350px] w-full rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 relative shadow-sm">
        <MapContainer 
          center={position} 
          zoom={13} 
          style={{ height: "100%", width: "100%" }}
        >
          <ChangeView center={position} />
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />
          <LocationMarker onLocationSelect={handleSelect} position={position} />
        </MapContainer>
        
        <div className="absolute top-4 right-4 z-[1000] flex flex-col gap-2">
           <div className="bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xl px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-lg flex items-center gap-3">
              <div className="h-8 w-8 bg-[#00BC7D]/10 rounded-lg flex items-center justify-center text-[#00BC7D]">
                 <MapPin size={16} />
              </div>
              <div className="flex flex-col">
                 <span className="text-[10px] font-semibold text-zinc-500">Selected Location</span>
                 <span className="text-xs font-medium text-zinc-900 dark:text-zinc-100">
                   {position[0].toFixed(4)}, {position[1].toFixed(4)}
                 </span>
              </div>
           </div>
        </div>

        <div className="absolute bottom-4 left-4 z-[1000] bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xl px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-[#00BC7D] pointer-events-none flex items-center gap-2 shadow-lg">
            <div className="h-2 w-2 bg-[#00BC7D] rounded-full animate-pulse" />
            Click map to adjust position
        </div>
      </div>
    </div>
  );
}
