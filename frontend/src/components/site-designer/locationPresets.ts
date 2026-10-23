export interface LocationPreset {
  id: string;
  title: string;
  address: string;
  lat: number;
  lng: number;
  discom: string;
  tariffRate: number; // ₹ per unit
  irradiance: string;
  sunElevationNoon: number;
  satelliteImage: string;
  suggestedRoofAreaSqFt: number;
}

export const LOCATION_PRESETS: LocationPreset[] = [
  {
    id: 'kgp-iit',
    title: 'Kharagpur (IIT Campus Area)',
    address: 'IIT Kharagpur, Kharagpur, Paschim Medinipur, West Bengal 721302',
    lat: 22.3149,
    lng: 87.3105,
    discom: 'WBSEDCL Medinipur',
    tariffRate: 8.40,
    irradiance: '5.1 kWh/m²/day',
    sunElevationNoon: 58,
    satelliteImage: 'https://images.unsplash.com/photo-1508873696983-2df5293cb325?q=80&w=1600&auto=format&fit=crop',
    suggestedRoofAreaSqFt: 720
  },
  {
    id: 'blr-indiranagar',
    title: 'Indiranagar Rooftop, Bengaluru',
    address: 'Indiranagar, 100ft Road, Bengaluru, Karnataka 560038',
    lat: 12.9784,
    lng: 77.6408,
    discom: 'BESCOM Urban',
    tariffRate: 8.25,
    irradiance: '5.4 kWh/m²/day',
    sunElevationNoon: 68,
    satelliteImage: 'https://images.unsplash.com/photo-1508873696983-2df5293cb325?q=80&w=1600&auto=format&fit=crop',
    suggestedRoofAreaSqFt: 620
  },
  {
    id: 'noida-sec62',
    title: 'Electronic City, Sector 62, Noida',
    address: 'Sector 62, Electronic City, Noida, Uttar Pradesh 201309',
    lat: 28.6280,
    lng: 77.3649,
    discom: 'PVVNL Western UP',
    tariffRate: 7.80,
    irradiance: '5.1 kWh/m²/day',
    sunElevationNoon: 52,
    satelliteImage: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?q=80&w=1600&auto=format&fit=crop',
    suggestedRoofAreaSqFt: 780
  },
  {
    id: 'mum-bkc',
    title: 'Bandra Kurla Complex, Mumbai',
    address: 'G Block BKC, Bandra Kurla Complex, Mumbai, Maharashtra 400051',
    lat: 19.0657,
    lng: 72.8687,
    discom: 'Adani Electricity Mumbai',
    tariffRate: 9.60,
    irradiance: '5.2 kWh/m²/day',
    sunElevationNoon: 62,
    satelliteImage: 'https://images.unsplash.com/photo-1567157577867-05ccb1388e66?q=80&w=1600&auto=format&fit=crop',
    suggestedRoofAreaSqFt: 540
  },
  {
    id: 'kol-saltlake',
    title: 'Sector V Salt Lake, Kolkata',
    address: 'Salt Lake Sector V, Bidhannagar, Kolkata, West Bengal 700091',
    lat: 22.5804,
    lng: 88.4378,
    discom: 'WBSEDCL / CESC',
    tariffRate: 8.90,
    irradiance: '4.9 kWh/m²/day',
    sunElevationNoon: 56,
    satelliteImage: 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?q=80&w=1600&auto=format&fit=crop',
    suggestedRoofAreaSqFt: 680
  }
];

interface NominatimItem {
  display_name: string;
  lat: string;
  lon: string;
  address?: {
    state?: string;
    city?: string;
    country?: string;
    suburb?: string;
    road?: string;
  };
}

export async function searchGeocodeLocation(query: string): Promise<LocationPreset[]> {
  const clean = query.trim().toLowerCase();
  if (!clean) return LOCATION_PRESETS;

  // 1. Check local preset matches first
  const localMatches = LOCATION_PRESETS.filter(p => 
    p.title.toLowerCase().includes(clean) || 
    p.address.toLowerCase().includes(clean) ||
    clean.includes(p.id.split('-')[0])
  );

  // 2. Query OpenStreetMap Nominatim for real geocoding anywhere
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=6&addressdetails=1`, {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'ApnaSolar-SiteDesigner/2.0 (apnasolar-solar-platform)'
      }
    });

    if (res.ok) {
      const data: NominatimItem[] = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        const geoResults: LocationPreset[] = data.map((item, idx: number) => {
          const lat = parseFloat(item.lat);
          const lng = parseFloat(item.lon);
          const approxElevation = Math.max(35, Math.min(78, Math.round(90 - Math.abs(lat - 23.4))));
          const shortTitle = item.address?.suburb || item.address?.road || item.address?.city || item.display_name.split(',')[0] || query;

          return {
            id: `geo-${idx}-${Date.now()}`,
            title: shortTitle,
            address: item.display_name,
            lat,
            lng,
            discom: item.address?.state ? `State DISCOM (${item.address.state})` : 'Regional Power DISCOM',
            tariffRate: lat > 20 ? 8.20 : 8.75,
            irradiance: '5.1 kWh/m²/day',
            sunElevationNoon: approxElevation,
            satelliteImage: `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/${lat2tile(lat, 18)}/${lon2tile(lng, 18)}`,
            suggestedRoofAreaSqFt: 650
          };
        });

        return [...geoResults, ...localMatches.filter(l => !geoResults.some(g => g.title === l.title))];
      }
    }
  } catch (err) {
    console.warn('Geocoding search failed, using local presets:', err);
  }

  return localMatches.length > 0 ? localMatches : LOCATION_PRESETS;
}

export async function reverseGeocodeLocation(lat: number, lng: number): Promise<LocationPreset> {
  const approxElevation = Math.max(35, Math.min(78, Math.round(90 - Math.abs(lat - 23.4))));
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`, {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'ApnaSolar-SiteDesigner/2.0 (apnasolar-solar-platform)'
      }
    });
    if (res.ok) {
      const item: NominatimItem = await res.json();
      const title = item.address?.suburb || item.address?.road || item.address?.city || item.display_name.split(',')[0] || 'Current Location';
      return {
        id: `current-loc-${Date.now()}`,
        title: `${title} (Current Location)`,
        address: item.display_name || `Lat ${lat.toFixed(5)}, Lon ${lng.toFixed(5)}`,
        lat,
        lng,
        discom: item.address?.state ? `${item.address.state} DISCOM` : 'Local Power DISCOM',
        tariffRate: lat > 20 ? 8.25 : 8.70,
        irradiance: '5.2 kWh/m²/day',
        sunElevationNoon: approxElevation,
        satelliteImage: `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/${lat2tile(lat, 19)}/${lon2tile(lng, 19)}`,
        suggestedRoofAreaSqFt: 640
      };
    }
  } catch (err) {
    console.warn('Reverse geocode failed:', err);
  }

  // High precision coordinates fallback
  return {
    id: `current-loc-${Date.now()}`,
    title: `My Current Rooftop Site (${lat.toFixed(4)}°, ${lng.toFixed(4)}°)`,
    address: `Exact GPS Coordinates: ${lat.toFixed(5)}° N, ${lng.toFixed(5)}° E`,
    lat,
    lng,
    discom: 'Regional DISCOM Net-Meter',
    tariffRate: 8.50,
    irradiance: '5.2 kWh/m²/day',
    sunElevationNoon: approxElevation,
    satelliteImage: `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/19/${lat2tile(lat, 19)}/${lon2tile(lng, 19)}`,
    suggestedRoofAreaSqFt: 640
  };
}

function lon2tile(lon: number, zoom: number) {
  return Math.floor(((lon + 180) / 360) * Math.pow(2, zoom));
}
function lat2tile(lat: number, zoom: number) {
  return Math.floor(
    ((1 -
      Math.log(Math.tan((lat * Math.PI) / 180) + 1 / Math.cos((lat * Math.PI) / 180)) /
        Math.PI) /
      2) *
      Math.pow(2, zoom)
  );
}
