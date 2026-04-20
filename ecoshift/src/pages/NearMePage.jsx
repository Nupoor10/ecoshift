import { useState, useEffect, useRef } from 'react'

const CATEGORIES = [
    {
        id: 'recycling',
        label: 'Recycling centres',
        icon: '♻️',
        color: '#1D9E75',
        lightBg: '#f0faf4',
        border: '#86efac',
        query: 'recycling centre',
        description: 'Drop off materials that cannot go in household bins',
    },
    {
        id: 'charity',
        label: 'Charity shops',
        icon: '🤝',
        color: '#7F77DD',
        lightBg: '#f5f3ff',
        border: '#c4b5fd',
        query: 'charity shop',
        description: 'Donate clothes, books and household items',
    },
    {
        id: 'food_bank',
        label: 'Food banks',
        icon: '🥫',
        color: '#D85A30',
        lightBg: '#fff7f0',
        border: '#fdba74',
        query: 'food bank',
        description: 'Donate surplus food to those who need it',
    },
    {
        id: 'community_garden',
        label: 'Community gardens',
        icon: '🌱',
        color: '#2d8f2d',
        lightBg: '#f0faf0',
        border: '#86efac',
        query: 'community garden allotment',
        description: 'Grow food locally and reduce food miles',
    },
]

const UK_CITIES = [
    { name: 'London', lat: 51.5074, lon: -0.1278 },
    { name: 'Birmingham', lat: 52.4862, lon: -1.8904 },
    { name: 'Manchester', lat: 53.4808, lon: -2.2426 },
    { name: 'Glasgow', lat: 55.8642, lon: -4.2518 },
    { name: 'Leeds', lat: 53.8008, lon: -1.5491 },
    { name: 'Liverpool', lat: 53.4084, lon: -2.9916 },
    { name: 'Newcastle', lat: 54.9783, lon: -1.6178 },
    { name: 'Sheffield', lat: 53.3811, lon: -1.4701 },
    { name: 'Bristol', lat: 51.4545, lon: -2.5879 },
    { name: 'Edinburgh', lat: 55.9533, lon: -3.1883 },
    { name: 'Cardiff', lat: 51.4816, lon: -3.1791 },
    { name: 'Belfast', lat: 54.5973, lon: -5.9301 },
].sort((a, b) => a.name.localeCompare(b.name));

async function searchNominatim(lat, lon, radiusM, query) {
    const url =
        `https://nominatim.openstreetmap.org/search?` +
        `q=${encodeURIComponent(query)}&` +
        `format=json&limit=20&` +
        `viewbox=${lon - 0.2},${lat + 0.15},${lon + 0.2},${lat - 0.15}&` +
        `bounded=1&addressdetails=1`

    const res  = await fetch(url, { headers: { 'Accept-Language': 'en' } })
    const data = await res.json()

    return data
        .map(item => ({
            id:      item.place_id,
            name:    item.display_name.split(',')[0],
            address: item.display_name.split(',').slice(1, 3).join(',').trim(),
            lat:     parseFloat(item.lat),
            lon:     parseFloat(item.lon),
            type:    item.type,
        }))
        .filter(item => {
            const dLat = (item.lat - lat) * 111000
            const dLon = (item.lon - lon) * 111000 * Math.cos(lat * Math.PI / 180)
            return Math.sqrt(dLat * dLat + dLon * dLon) <= radiusM
        })
}

function haversineKm(lat1, lon1, lat2, lon2) {
    const R    = 6371
    const dLat = (lat2 - lat1) * Math.PI / 180
    const dLon = (lon2 - lon1) * Math.PI / 180
    const a    =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(lat1 * Math.PI / 180) *
        Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) ** 2
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

export default function NearMePage() {
    const [userLocation, setUserLocation]     = useState(UK_CITIES[0])
    const [activeCategory, setActiveCategory] = useState(null)
    const [places, setPlaces]                 = useState([])
    const [loadingPlaces, setLoadingPlaces]   = useState(false)
    const [selectedPlace, setSelectedPlace]   = useState(null)
    const [radius, setRadius]                 = useState(5000) // Default to 5km

    const mapRef      = useRef(null)
    const leafletMap  = useRef(null)
    const markersRef  = useRef([])
    const circleRef   = useRef(null)
    const userMarker  = useRef(null)

    // 1. Map initialization and First Marker
    useEffect(() => {
        if (!window.L || !mapRef.current || leafletMap.current) return;

        const L = window.L;

        // Initialize the map centered on the current userLocation
        const map = L.map(mapRef.current, { zoomControl: true })
            .setView([userLocation.lat, userLocation.lon], 13);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap',
            maxZoom: 19,
        }).addTo(map);

        leafletMap.current = map;

        // Place the initial marker for London (or the first city)
        placeUserMarker(userLocation.lat, userLocation.lon);

        return () => {
            if (leafletMap.current) {
                leafletMap.current.remove();
                leafletMap.current = null;
            }
        };
    }, []); // Runs once on mount

    // Init Leaflet map on mount
    useEffect(() => {
        if (leafletMap.current && userLocation) {
            placeUserMarker(userLocation.lat, userLocation.lon);
        }
    }, [userLocation]);

    function handleCityChange(cityName) {
        const city = UK_CITIES.find(c => c.name === cityName)
        if (city) {
            setUserLocation(city)
            setPlaces([]) // Clear old results
            setActiveCategory(null)
        }
    }

    function placeUserMarker(lat, lon) {
        const L = window.L;
        const map = leafletMap.current;
        if (!L || !map) return;

        // Clear previous UI elements
        if (userMarker.current) map.removeLayer(userMarker.current);
        if (circleRef.current) map.removeLayer(circleRef.current);

        const markerColor = '#1D9E75';

        const icon = L.divIcon({
            html: `<div style="width:18px;height:18px;border-radius:50%;background:${markerColor};border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.3)"></div>`,
            className: '',
            iconSize: [18, 18],
            iconAnchor: [9, 9],
        });

        userMarker.current = L.marker([lat, lon], { icon })
            .addTo(map)
            .bindPopup(`<strong>${userLocation.name} City Centre</strong>`);

        circleRef.current = L.circle([lat, lon], {
            radius,
            color: markerColor,
            fillColor: markerColor,
            fillOpacity: 0.04,
            weight: 1,
            dashArray: '5 5',
        }).addTo(map);

        // Smoothly pan to the new city
        map.flyTo([lat, lon], 13);
    }

    // Update radius circle when radius changes
    useEffect(() => {
        if (!userLocation || !circleRef.current || !leafletMap.current) return
        circleRef.current.setRadius(radius)
    }, [radius])

    async function searchCategory(cat) {
        if (!userLocation) return
        setActiveCategory(cat.id)
        setLoadingPlaces(true)
        setPlaces([])
        setSelectedPlace(null)

        // Clear old place markers
        markersRef.current.forEach(m => leafletMap.current?.removeLayer(m))
        markersRef.current = []

        try {
            const results = await searchNominatim(
                userLocation.lat, userLocation.lon, radius, cat.query
            )

            const sorted = results
                .map(p => ({
                    ...p,
                    distanceKm: haversineKm(userLocation.lat, userLocation.lon, p.lat, p.lon),
                }))
                .sort((a, b) => a.distanceKm - b.distanceKm)
                .slice(0, 15)

            setPlaces(sorted)

            const L   = window.L
            const map = leafletMap.current
            if (!L || !map) return

            sorted.forEach((place, i) => {
                const icon = L.divIcon({
                    html: `<div style="
            width:32px;height:32px;border-radius:50%;
            background:${cat.color};border:2px solid #fff;
            display:flex;align-items:center;justify-content:center;
            font-size:14px;box-shadow:0 2px 8px rgba(0,0,0,0.25);
            cursor:pointer;
          ">${cat.icon}</div>`,
                    className: '',
                    iconSize: [32, 32],
                    iconAnchor: [16, 16],
                })

                const marker = L.marker([place.lat, place.lon], { icon })
                    .addTo(map)
                    .bindPopup(`
            <div style="font-family:sans-serif;min-width:160px">
              <p style="font-weight:600;font-size:13px;margin:0 0 4px">${place.name}</p>
              <p style="font-size:11px;color:#6e655a;margin:0 0 4px">${place.address}</p>
              <p style="font-size:11px;color:${cat.color};font-weight:600;margin:0">
                ${place.distanceKm.toFixed(1)} km away
              </p>
            </div>
          `)

                marker.on('click', () => setSelectedPlace(place))
                markersRef.current.push(marker)
            })

            if (sorted.length > 0) {
                const group = L.featureGroup(markersRef.current)
                map.fitBounds(group.getBounds().pad(0.25))
            }
        } catch (err) {
            setPlaces([])
        } finally {
            setLoadingPlaces(false)
        }
    }

    function flyToPlace(place) {
        setSelectedPlace(place)
        leafletMap.current?.flyTo([place.lat, place.lon], 16, { duration: 1 })
    }

    const activeCat = CATEGORIES.find(c => c.id === activeCategory)

    return (
        <div className="animate-fade-in">

            {/* ── Header ───────────────────────────────────── */}
            <div className="mb-6">
                <h1 className="font-display text-4xl text-stone-900 mb-2">Near me</h1>
                <p className="text-stone-500 text-base leading-relaxed max-w-lg">
                    Find eco-friendly places nearby — recycling centres, charity shops, repair cafes, community gardens and more.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

                {/* ── LEFT — controls + results ─────────────── */}
                <div className="flex flex-col gap-4">

                    <div className="card-pad">
                        <p className="label mb-2">Your location</p>
                        <select
                            className="w-full p-2.5 rounded-xl border border-stone-200 text-sm focus:ring-2 focus:ring-forest-300 outline-none"
                            value={userLocation.name}
                            onChange={(e) => handleCityChange(e.target.value)}
                        >
                            {UK_CITIES.map(city => (
                                <option key={city.name} value={city.name}>
                                    {city.name}, UK
                                </option>
                            ))}
                        </select>
                        <p className="text-[10px] text-stone-400 mt-2 uppercase tracking-wider font-semibold">
                            Showing results for {userLocation.name}
                        </p>
                    </div>

                    {/* Radius slider */}
                    {userLocation && (
                        <div className="card-pad">
                            <div className="flex justify-between items-center mb-2">
                                <p className="label">Search radius</p>
                                <span className="text-sm font-medium text-stone-700">
                  {(radius / 1000).toFixed(0)} km
                </span>
                            </div>
                            <input
                                type="range"
                                min="1000"
                                max="10000"
                                step="500"
                                value={radius}
                                onChange={e => setRadius(Number(e.target.value))}
                                style={{ width: '100%' }}
                            />
                            <div className="flex justify-between mt-1">
                                <span className="text-xs text-stone-400">1 km</span>
                                <span className="text-xs text-stone-400">10 km</span>
                            </div>
                        </div>
                    )}

                    {/* Category buttons */}
                    <div>
                        <p className="label mb-3">What are you looking for?</p>
                        <div className="flex flex-col gap-2">
                            {CATEGORIES.map(cat => (
                                <button
                                    key={cat.id}
                                    onClick={() => userLocation && searchCategory(cat)}
                                    disabled={!userLocation || loadingPlaces}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '10px',
                                        padding: '10px 14px',
                                        borderRadius: '12px',
                                        border: activeCategory === cat.id
                                            ? `1.5px solid ${cat.color}`
                                            : '0.5px solid var(--color-border-tertiary)',
                                        background: activeCategory === cat.id
                                            ? cat.lightBg
                                            : 'var(--color-background-primary)',
                                        cursor: userLocation && !loadingPlaces ? 'pointer' : 'not-allowed',
                                        opacity: !userLocation ? 0.5 : 1,
                                        transition: 'all 0.15s',
                                        textAlign: 'left',
                                        width: '100%',
                                    }}
                                >
                                    <span style={{ fontSize: '20px', flexShrink: 0 }}>{cat.icon}</span>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <p style={{
                                            fontSize: '13px',
                                            fontWeight: activeCategory === cat.id ? 600 : 400,
                                            color: activeCategory === cat.id
                                                ? cat.color
                                                : 'var(--color-text-primary)',
                                            margin: 0,
                                        }}>
                                            {cat.label}
                                        </p>
                                        <p style={{
                                            fontSize: '11px',
                                            color: 'var(--color-text-tertiary)',
                                            margin: 0,
                                        }}>
                                            {cat.description}
                                        </p>
                                    </div>
                                    {activeCategory === cat.id && places.length > 0 && (
                                        <span style={{
                                            fontSize: '11px',
                                            fontWeight: 600,
                                            padding: '2px 8px',
                                            borderRadius: '99px',
                                            background: cat.color,
                                            color: '#fff',
                                            flexShrink: 0,
                                        }}>
                      {places.length}
                    </span>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Loading */}
                    {loadingPlaces && (
                        <div className="card-pad text-center py-6">
                            <p className="text-stone-400 text-sm">Searching nearby...</p>
                        </div>
                    )}

                    {/* No results */}
                    {!loadingPlaces && activeCategory && places.length === 0 && (
                        <div className="card-pad text-center py-6">
                            <p className="text-2xl mb-2">🔍</p>
                            <p className="text-stone-500 text-sm">
                                No results found within {(radius / 1000).toFixed(0)} km.
                            </p>
                            <p className="text-stone-400 text-xs mt-1">
                                Try increasing the search radius above.
                            </p>
                        </div>
                    )}

                    {/* Results list */}
                    {places.length > 0 && activeCat && !loadingPlaces && (
                        <div className="flex flex-col gap-2">
                            <p className="label">{places.length} places found</p>
                            {places.map((place, i) => (
                                <button
                                    key={place.id || i}
                                    onClick={() => flyToPlace(place)}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'flex-start',
                                        gap: '10px',
                                        padding: '10px 12px',
                                        borderRadius: '12px',
                                        border: selectedPlace?.id === place.id
                                            ? `1.5px solid ${activeCat.color}`
                                            : '0.5px solid var(--color-border-tertiary)',
                                        background: selectedPlace?.id === place.id
                                            ? activeCat.lightBg
                                            : 'var(--color-background-primary)',
                                        cursor: 'pointer',
                                        transition: 'all 0.15s',
                                        textAlign: 'left',
                                        width: '100%',
                                    }}
                                >
                  <span style={{ fontSize: '18px', flexShrink: 0, marginTop: '1px' }}>
                    {activeCat.icon}
                  </span>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <p style={{
                                            fontSize: '13px',
                                            fontWeight: 500,
                                            color: 'var(--color-text-primary)',
                                            margin: '0 0 2px',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            whiteSpace: 'nowrap',
                                        }}>
                                            {place.name}
                                        </p>
                                        <p style={{
                                            fontSize: '11px',
                                            color: 'var(--color-text-secondary)',
                                            margin: 0,
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            whiteSpace: 'nowrap',
                                        }}>
                                            {place.address}
                                        </p>
                                    </div>
                                    <span style={{
                                        fontSize: '11px',
                                        fontWeight: 600,
                                        color: activeCat.color,
                                        flexShrink: 0,
                                        marginTop: '2px',
                                    }}>
                    {place.distanceKm.toFixed(1)} km
                  </span>
                                </button>
                            ))}
                        </div>
                    )}

                </div>

                {/* ── RIGHT — map ──────────────────────────────── */}
                <div className="lg:col-span-2">
                    <div style={{
                        borderRadius: '16px',
                        overflow: 'hidden',
                        border: '0.5px solid var(--color-border-tertiary)',
                        height: '620px',
                        position: 'sticky',
                        top: '80px',
                    }}>
                        <div ref={mapRef} style={{ width: '100%', height: '100%' }} />

                        {/* Overlay before location is set */}
                        {!userLocation && (
                            <div style={{
                                position: 'absolute',
                                inset: 0,
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                background: 'rgba(248,247,244,0.88)',
                                pointerEvents: 'none',
                                zIndex: 400,
                            }}>
                                <p style={{ fontSize: '40px', marginBottom: '10px' }}>🗺</p>
                                <p style={{
                                    fontSize: '14px', fontWeight: 500,
                                    color: 'var(--color-text-primary)', marginBottom: '4px',
                                }}>
                                    Map will appear here
                                </p>
                                <p style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>
                                    Click "Use my location" to get started
                                </p>
                            </div>
                        )}
                    </div>

                    <p style={{
                        fontSize: '11px',
                        color: 'var(--color-text-tertiary)',
                        marginTop: '6px',
                        textAlign: 'right',
                    }}>
                        Map data from OpenStreetMap · Places via Nominatim
                    </p>
                </div>

            </div>
        </div>
    )
}