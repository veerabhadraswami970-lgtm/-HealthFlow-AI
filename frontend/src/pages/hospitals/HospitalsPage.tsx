import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { apiGet } from '@/lib/api'
import { Hospital, BloodBank, BloodInventoryItem } from '@/types'
import { Card, Badge, Button } from '@/components/ui'
import { CardSkeleton, LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { ErrorState } from '@/components/ui/ErrorState'
import { getDistanceLabel, BLOOD_TYPES, cn } from '@/lib/utils'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import {
  Hospital as HospitalIcon,
  MapPin,
  Phone,
  Star,
  Droplet,
  Navigation,
  Search,
  Filter,
  AlertCircle,
  Bed,
  Ambulance,
  Siren,
  ChevronDown,
} from 'lucide-react'

// Fix Leaflet marker icons
delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

export function HospitalsPage() {
  const [activeTab, setActiveTab] = useState<'hospitals' | 'bloodbanks'>('hospitals')
  const [userLocation, setUserLocation] = useState<{ lat: number; lon: number } | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [emergencyOnly, setEmergencyOnly] = useState(false)
  const [selectedBloodType, setSelectedBloodType] = useState('')
  const [mapCenter, setMapCenter] = useState<[number, number]>([20.5937, 78.9629]) // India center

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const loc = { lat: pos.coords.latitude, lon: pos.coords.longitude }
          setUserLocation(loc)
          setMapCenter([loc.lat, loc.lon])
        },
        () => {
          // Default to Mumbai if location denied
          setUserLocation({ lat: 19.0760, lon: 72.8777 })
          setMapCenter([19.0760, 72.8777])
        }
      )
    }
  }, [])

  // Hospitals query
  const { data: hospitalData, isLoading: loadingHospitals, error: hospitalError, refetch: refetchHospitals } = useQuery({
    queryKey: ['hospitals', 'nearby', userLocation, emergencyOnly],
    queryFn: () =>
      apiGet<{ hospitals: Hospital[]; total: number }>('/hospitals/nearby', {
        lat: userLocation!.lat,
        lon: userLocation!.lon,
        radius: 50,
        emergency_only: emergencyOnly || undefined,
        limit: 30,
      }),
    enabled: !!userLocation && activeTab === 'hospitals',
    staleTime: 5 * 60 * 1000,
  })

  // Blood banks query
  const { data: bloodData, isLoading: loadingBlood, error: bloodError, refetch: refetchBlood } = useQuery({
    queryKey: ['bloodbanks', 'nearby', userLocation, selectedBloodType],
    queryFn: () =>
      apiGet<{ bloodBanks: BloodBank[]; total: number }>('/bloodbanks/nearby', {
        lat: userLocation!.lat,
        lon: userLocation!.lon,
        radius: 50,
        blood_type: selectedBloodType || undefined,
        limit: 30,
      }),
    enabled: !!userLocation && activeTab === 'bloodbanks',
    staleTime: 5 * 60 * 1000,
  })

  const hospitals = hospitalData?.hospitals || []
  const bloodBanks = bloodData?.bloodBanks || []

  const tabs = [
    { key: 'hospitals' as const, label: 'Hospitals', icon: HospitalIcon, count: hospitals.length },
    { key: 'bloodbanks' as const, label: 'Blood Banks', icon: Droplet, count: bloodBanks.length },
  ]

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-rose-600 flex items-center justify-center">
              <HospitalIcon className="w-5 h-5 text-white" />
            </div>
            Hospital & Blood Bank Finder
          </h1>
          <p className="text-muted-foreground mt-1">Find nearby hospitals and blood banks in real-time</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-900">
          <Navigation className="w-3.5 h-3.5 text-emerald-500" />
          <span className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
            {userLocation ? 'Location detected' : 'Detecting location...'}
          </span>
        </div>
      </div>

      {/* Emergency Banner */}
      <div className="bg-gradient-to-r from-red-600 to-rose-600 rounded-2xl p-6 text-white flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center flex-shrink-0">
          <Siren className="w-7 h-7 text-white" />
        </div>
        <div className="flex-1">
          <h2 className="font-black text-lg">Emergency?</h2>
          <p className="text-white/80 text-sm">Call 108 for ambulance or 112 for general emergency</p>
        </div>
        <a href="tel:108" className="px-5 py-2.5 bg-white text-red-600 font-bold text-sm rounded-xl hover:bg-white/90 transition-colors flex items-center gap-2 flex-shrink-0">
          <Phone className="w-4 h-4" />
          Call 108
        </a>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 bg-muted p-1 rounded-xl w-fit">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all',
              activeTab === tab.key
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Map */}
        <div className="lg:col-span-3">
          <Card className="overflow-hidden p-0">
            <div className="h-[500px] relative">
              <MapContainer
                center={mapCenter}
                zoom={12}
                className="h-full w-full rounded-2xl"
                style={{ zIndex: 1 }}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {activeTab === 'hospitals'
                  ? hospitals
                      .filter((h) => h.location)
                      .map((hospital) => (
                        <Marker
                          key={hospital.id}
                          position={[hospital.location!.latitude, hospital.location!.longitude]}
                        >
                          <Popup>
                            <div className="text-xs">
                              <p className="font-bold">{hospital.name}</p>
                              <p className="text-gray-600">{hospital.address}</p>
                              {hospital.phone && <p>📞 {hospital.phone}</p>}
                              {hospital.distanceKm && <p>📍 {getDistanceLabel(hospital.distanceKm)}</p>}
                            </div>
                          </Popup>
                        </Marker>
                      ))
                  : bloodBanks
                      .filter((b) => b.location)
                      .map((bb) => (
                        <Marker
                          key={bb.id}
                          position={[bb.location!.latitude, bb.location!.longitude]}
                        >
                          <Popup>
                            <div className="text-xs">
                              <p className="font-bold">{bb.name}</p>
                              <p className="text-gray-600">{bb.address}</p>
                              {bb.phone && <p>📞 {bb.phone}</p>}
                            </div>
                          </Popup>
                        </Marker>
                      ))}
              </MapContainer>
            </div>
          </Card>
        </div>

        {/* List */}
        <div className="lg:col-span-2 space-y-4">
          {/* Filters */}
          {activeTab === 'hospitals' ? (
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={emergencyOnly}
                onChange={(e) => setEmergencyOnly(e.target.checked)}
                className="w-4 h-4 rounded"
              />
              <span className="text-sm font-medium">Emergency only</span>
              <Ambulance className="w-4 h-4 text-red-500" />
            </label>
          ) : (
            <div>
              <label className="text-xs font-medium text-muted-foreground block mb-1.5">Filter by blood type</label>
              <select
                value={selectedBloodType}
                onChange={(e) => setSelectedBloodType(e.target.value)}
                className="w-full h-10 rounded-xl border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              >
                <option value="">All Types</option>
                {BLOOD_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          )}

          {/* Results List */}
          {(activeTab === 'hospitals' ? loadingHospitals : loadingBlood) ? (
            <div className="space-y-3">
              {[1, 2, 3, 4].map((i) => <CardSkeleton key={i} />)}
            </div>
          ) : (activeTab === 'hospitals' ? hospitalError : bloodError) ? (
            <ErrorState
              onRetry={() => activeTab === 'hospitals' ? refetchHospitals() : refetchBlood()}
              message="Failed to load data"
            />
          ) : activeTab === 'hospitals' ? (
            hospitals.length === 0 ? (
              <ErrorState type="empty" title="No hospitals found nearby" message="Try increasing the search radius" />
            ) : (
              <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
                {hospitals.map((hospital) => (
                  <div
                    key={hospital.id}
                    className="bg-card border border-border rounded-xl p-4 card-hover shadow-card"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-sm flex-1">{hospital.name}</h3>
                      {hospital.distanceKm !== undefined && (
                        <Badge variant="info">
                          <MapPin className="w-2.5 h-2.5" />
                          {getDistanceLabel(hospital.distanceKm)}
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mb-2">{hospital.address}, {hospital.city}</p>

                    <div className="flex items-center gap-3 mb-2 text-xs">
                      {hospital.rating && (
                        <span className="flex items-center gap-1 text-amber-600">
                          <Star className="w-3 h-3 fill-amber-400" />
                          {hospital.rating}
                        </span>
                      )}
                      {hospital.emergencyAvailable && (
                        <Badge variant="error">
                          <Siren className="w-2.5 h-2.5" /> Emergency
                        </Badge>
                      )}
                      {hospital.isGovernment && (
                        <Badge variant="success">Govt</Badge>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {hospital.specialties?.slice(0, 3).map((s) => (
                        <span key={s} className="text-[10px] px-2 py-0.5 rounded-full bg-muted font-medium">{s}</span>
                      ))}
                    </div>

                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      {hospital.generalBeds && (
                        <span className="flex items-center gap-1">
                          <Bed className="w-3 h-3" /> {hospital.generalBeds} beds
                        </span>
                      )}
                      {hospital.phone && (
                        <a href={`tel:${hospital.phone}`} className="flex items-center gap-1 text-primary hover:underline ml-auto">
                          <Phone className="w-3 h-3" /> Call
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : (
            bloodBanks.length === 0 ? (
              <ErrorState type="empty" title="No blood banks found nearby" />
            ) : (
              <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
                {bloodBanks.map((bb) => (
                  <div
                    key={bb.id}
                    className="bg-card border border-border rounded-xl p-4 card-hover shadow-card"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-sm">{bb.name}</h3>
                      {bb.distanceKm !== undefined && (
                        <Badge variant="info">
                          <MapPin className="w-2.5 h-2.5" />
                          {getDistanceLabel(bb.distanceKm)}
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mb-3">{bb.address}, {bb.city}</p>

                    {/* Blood Inventory */}
                    {bb.inventory && bb.inventory.length > 0 && (
                      <div className="grid grid-cols-4 gap-1.5 mb-3">
                        {bb.inventory.map((item: BloodInventoryItem) => (
                          <div
                            key={item.bloodType}
                            className={cn(
                              'text-center p-1.5 rounded-lg text-[10px] font-bold',
                              item.unitsAvailable > 10
                                ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                                : item.unitsAvailable > 0
                                ? 'bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                                : 'bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-300'
                            )}
                          >
                            <div>{item.bloodType}</div>
                            <div>{item.unitsAvailable}u</div>
                          </div>
                        ))}
                      </div>
                    )}

                    {bb.phone && (
                      <a href={`tel:${bb.phone}`} className="flex items-center gap-1 text-xs text-primary hover:underline">
                        <Phone className="w-3 h-3" /> {bb.phone}
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      </div>
    </div>
  )
}
