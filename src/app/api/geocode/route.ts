import { NextRequest, NextResponse } from 'next/server';

const LOCALITY_COORDINATES: Record<string, { lat: number; lng: number; city: string }> = {
  'mp nagar': { lat: 23.2335, lng: 77.4322, city: 'Bhopal' },
  'arera colony': { lat: 23.2185, lng: 77.4326, city: 'Bhopal' },
  '10 no. market': { lat: 23.2148, lng: 77.4302, city: 'Bhopal' },
  '10 number market': { lat: 23.2148, lng: 77.4302, city: 'Bhopal' },
  'new market': { lat: 23.2389, lng: 77.4012, city: 'Bhopal' },
  'kolar road': { lat: 23.1764, lng: 77.4221, city: 'Bhopal' },
  'bawadiya kalan': { lat: 23.1895, lng: 77.4478, city: 'Bhopal' },
  'shamla hills': { lat: 23.2425, lng: 77.3879, city: 'Bhopal' },
  'gulmohar': { lat: 23.1972, lng: 77.4338, city: 'Bhopal' },
  'shahpura': { lat: 23.195, lng: 77.425, city: 'Bhopal' },
  'hoshangabad road': { lat: 23.1800, lng: 77.4600, city: 'Bhopal' },
  'tt nagar': { lat: 23.2350, lng: 77.4080, city: 'Bhopal' },
  'chuna bhatti': { lat: 23.2050, lng: 77.4180, city: 'Bhopal' },
  'indrapuri': { lat: 23.2670, lng: 77.4670, city: 'Bhopal' },
  'ayodhya bypass': { lat: 23.2800, lng: 77.4700, city: 'Bhopal' },
  'bairagarh': { lat: 23.2750, lng: 77.3400, city: 'Bhopal' },
  'habibganj': { lat: 23.2200, lng: 77.4400, city: 'Bhopal' },
  'malviya nagar': { lat: 23.2380, lng: 77.4040, city: 'Bhopal' },
  'bhopal': { lat: 23.2599, lng: 77.4126, city: 'Bhopal' },
  'indore': { lat: 22.7196, lng: 75.8577, city: 'Indore' },
  'delhi': { lat: 28.6139, lng: 77.209, city: 'Delhi' },
  'mumbai': { lat: 19.076, lng: 72.8777, city: 'Mumbai' },
};

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const address = searchParams.get('address')?.toLowerCase().trim() || '';

  if (!address) {
    return NextResponse.json({ success: false, error: 'Address is required' }, { status: 400 });
  }

  // 1. Check local lookup table
  for (const [key, coords] of Object.entries(LOCALITY_COORDINATES)) {
    if (address.includes(key) || key.includes(address)) {
      return NextResponse.json({
        success: true,
        address,
        coordinates: { lat: coords.lat, lng: coords.lng },
        city: coords.city,
      });
    }
  }

  // 2. Optional Google Geocoding fallback if API key configured
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (apiKey) {
    try {
      const geoUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
        address + ', India'
      )}&key=${apiKey}`;
      const res = await fetch(geoUrl);
      if (res.ok) {
        const data = await res.json();
        if (data.results && data.results.length > 0) {
          const loc = data.results[0].geometry.location;
          return NextResponse.json({
            success: true,
            address: data.results[0].formatted_address,
            coordinates: { lat: loc.lat, lng: loc.lng },
          });
        }
      }
    } catch (e) {
      console.warn('Geocoding API error:', e);
    }
  }

  // Default fallback to Bhopal Central
  return NextResponse.json({
    success: true,
    address,
    coordinates: { lat: 23.2335, lng: 77.4322 },
    city: 'Bhopal',
    note: 'Approximate coordinates (City center)',
  });
}
