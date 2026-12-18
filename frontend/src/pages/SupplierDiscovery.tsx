import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { 
  MapPin, 
  Search, 
  Navigation, 
  Phone, 
  MessageSquare, 
  ExternalLink, 
  Plus, 
  CheckCircle2, 
  Star, 
  Trophy, 
  Filter, 
  X, 
  Loader2,
  Building2,
  Layers,
  FileCheck2,
  Compass,
  AlertCircle
} from 'lucide-react';
import api from '../services/api';

export default function SupplierDiscovery() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const prIdParam = searchParams.get('pr') || '';
  const materialParam = searchParams.get('material') || '';

  // Purchase Requests & Selected PR
  const [purchaseRequests, setPurchaseRequests] = useState<any[]>([]);
  const [selectedPrId, setSelectedPrId] = useState<string>(prIdParam);

  // Search Controls
  const [material, setMaterial] = useState<string>(materialParam || '8mm Toughened Glass');
  const [category] = useState<string>('Glass');
  const [locationName, setLocationName] = useState<string>('Hyderabad');
  const [radiusKm, setRadiusKm] = useState<number>(10);
  const [usingGeo, setUsingGeo] = useState<boolean>(false);

  // Data & Results
  const [loading, setLoading] = useState<boolean>(false);
  const [discoveryData, setDiscoveryData] = useState<any>(null);
  const [selectedSupplierPin, setSelectedSupplierPin] = useState<any>(null);

  // Filters
  const [filterMinRating, setFilterMinRating] = useState<number>(0);
  const [filterOpenOnly, setFilterOpenOnly] = useState<boolean>(false);

  // Modal State for Adding Supplier
  const [addModalSupplier, setAddModalSupplier] = useState<any | null>(null);
  const [addForm, setAddForm] = useState({
    supplierName: '',
    contactPerson: '',
    phone: '',
    email: '',
    location: '',
    categories: ''
  });
  const [addingSupplier, setAddingSupplier] = useState<boolean>(false);
  const [addedSuccessSupplier, setAddedSuccessSupplier] = useState<any | null>(null);

  // Fetch PRs list on mount
  useEffect(() => {
    api.get('/purchase-requests')
      .then(res => {
        setPurchaseRequests(res.data || []);
        if (prIdParam) {
          const matchedPr = res.data.find((p: any) => p._id === prIdParam);
          if (matchedPr) {
            setMaterial(matchedPr.material);
          }
        }
      })
      .catch(err => console.error(err));
  }, [prIdParam]);

  // Execute Supplier Discovery Search
  const runDiscoverySearch = (overrideLoc?: string, overrideRadius?: number) => {
    setLoading(true);
    const loc = overrideLoc !== undefined ? overrideLoc : locationName;
    const rad = overrideRadius !== undefined ? overrideRadius : radiusKm;

    api.get('/suppliers/discover', {
      params: {
        material,
        category,
        location: loc,
        radius: rad
      }
    })
      .then(res => {
        setDiscoveryData(res.data);
        if (res.data.bestMatch?.supplier) {
          setSelectedSupplierPin(res.data.bestMatch.supplier);
        }
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  // Initial Search
  useEffect(() => {
    runDiscoverySearch();
  }, []);

  // PR dropdown change
  const handlePrChange = (prId: string) => {
    setSelectedPrId(prId);
    const matched = purchaseRequests.find(p => p._id === prId);
    if (matched) {
      setMaterial(matched.material);
      // Auto trigger search with new material
      api.get('/suppliers/discover', {
        params: {
          material: matched.material,
          category,
          location: locationName,
          radius: radiusKm
        }
      }).then(res => {
        setDiscoveryData(res.data);
        if (res.data.bestMatch?.supplier) {
          setSelectedSupplierPin(res.data.bestMatch.supplier);
        }
      });
    }
  };

  // Geolocation trigger
  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }
    setUsingGeo(true);
    navigator.geolocation.getCurrentPosition(
      () => {
        setLocationName('Hyderabad (Current Location)');
        setUsingGeo(false);
        runDiscoverySearch('Hyderabad');
      },
      (err) => {
        console.warn(err);
        setUsingGeo(false);
        setLocationName('Hyderabad');
        runDiscoverySearch('Hyderabad');
      }
    );
  };

  // Open Add Supplier Modal
  const handleOpenAddModal = (s: any) => {
    setAddModalSupplier(s);
    setAddForm({
      supplierName: s.supplierName || '',
      contactPerson: s.contactPerson || 'Store Manager',
      phone: s.phone ? s.phone.replace(/[^0-9+]/g, '') : '+91 9876543210',
      email: s.email || `${s.supplierName.toLowerCase().replace(/[^a-z0-9]/g, '')}@gmail.com`,
      location: s.address || locationName,
      categories: Array.isArray(s.categories) ? s.categories.join(', ') : category
    });
  };

  // Submit Add Supplier
  const handleSaveSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddingSupplier(true);

    try {
      const payload = {
        supplierName: addForm.supplierName,
        contactPerson: addForm.contactPerson,
        phone: addForm.phone,
        email: addForm.email,
        location: addForm.location,
        categories: addForm.categories.split(',').map(c => c.trim()),
        materials: [material],
        rating: addModalSupplier?.googleRating || 4.2,
        reliabilityScore: 85,
        source: 'smart_discovery',
        verificationStatus: 'unverified',
        status: 'Active',
        notes: `Discovered nearby via Smart Supplier Discovery (Match Score: ${addModalSupplier?.smartMatchScore || 90}/100)`
      };

      const res = await api.post('/suppliers', payload);
      setAddModalSupplier(null);
      setAddedSuccessSupplier(res.data);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to add supplier.');
    } finally {
      setAddingSupplier(false);
    }
  };

  // Request Quotation from new supplier
  const handleRequestQuotationFromNew = (_supplierObj: any) => {
    if (selectedPrId) {
      navigate(`/quotations?pr=${selectedPrId}`);
    } else {
      navigate(`/requests`);
    }
  };

  const suppliersList = (discoveryData?.suppliers || []).filter((s: any) => {
    if (filterMinRating > 0 && s.googleRating < filterMinRating) return false;
    if (filterOpenOnly && !s.openNow) return false;
    return true;
  });

  const bestMatch = discoveryData?.bestMatch;

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-16 font-sans">
      {/* Header Banner */}
      <div className="bg-slate-900 text-white p-8 rounded-3xl border border-slate-800 shadow-2xl relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="absolute top-0 right-0 w-80 h-80 bg-primary-600/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/20 border border-amber-500/30 rounded-full text-amber-300 text-xs font-semibold uppercase tracking-wider">
            <Compass className="w-3.5 h-3.5 text-amber-400" />
            Hackathon Local Procurement Engine
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
            📍 Smart Supplier Discovery
          </h1>
          <p className="text-slate-400 text-sm max-w-2xl">
            Find nearby potential suppliers when your current vendor network doesn't have the right material match, price, or delivery timeline.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-3">
          <div className="p-3.5 bg-slate-800/80 rounded-2xl border border-slate-700/80 backdrop-blur-sm text-right">
            <div className="text-[10px] text-slate-400 font-semibold uppercase">Network Expansion</div>
            <div className="text-sm font-bold text-emerald-400 flex items-center gap-1 justify-end">
              <CheckCircle2 className="w-4 h-4" /> Live Local Discovery
            </div>
          </div>
        </div>
      </div>

      {/* Success Notification after adding a supplier */}
      {addedSuccessSupplier && (
        <div className="bg-emerald-500 text-white p-6 rounded-2xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 animate-in fade-in slide-in-from-top duration-300">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-6 h-6 flex-shrink-0" />
            <div>
              <h3 className="font-bold text-base">✅ Supplier added to your supplier network!</h3>
              <p className="text-emerald-100 text-xs mt-0.5">
                <strong>{addedSuccessSupplier.supplierName}</strong> saved to SQLite with status: <span className="bg-white/20 px-2 py-0.5 rounded text-[11px] font-bold">New / Not Yet Verified</span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 w-full md:w-auto">
            <button
              onClick={() => handleRequestQuotationFromNew(addedSuccessSupplier)}
              className="w-full md:w-auto px-4 py-2.5 bg-white text-emerald-700 hover:bg-emerald-50 font-bold text-xs rounded-xl shadow transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <FileCheck2 className="w-4 h-4" />
              Request Quotation
            </button>
            <button
              onClick={() => setAddedSuccessSupplier(null)}
              className="text-white hover:text-emerald-200 p-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Search Controls & Location Input Bar */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          
          {/* PR Selector Optional */}
          <div className="md:col-span-4 space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-primary-600" />
              Linked Purchase Request
            </label>
            <select
              value={selectedPrId}
              onChange={(e) => handlePrChange(e.target.value)}
              className="w-full p-3 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 text-xs font-semibold text-slate-800 transition-all cursor-pointer"
            >
              <option value="">-- Custom Material Search --</option>
              {purchaseRequests.map((pr) => (
                <option key={pr._id} value={pr._id}>
                  {pr.requestNumber} — {pr.material} ({pr.quantity} {pr.unit})
                </option>
              ))}
            </select>
          </div>

          {/* Material / Category Keyword Search */}
          <div className="md:col-span-4 space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
              <Search className="w-3.5 h-3.5 text-primary-600" />
              Material / Business Category
            </label>
            <div className="relative">
              <input
                type="text"
                value={material}
                onChange={(e) => setMaterial(e.target.value)}
                placeholder="e.g. 8mm Toughened Glass, LED strip..."
                className="w-full p-3 pl-9 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 text-xs font-semibold text-slate-800 transition-all"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5 pointer-events-none" />
            </div>
          </div>

          {/* Location Input & Geolocation */}
          <div className="md:col-span-4 space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center justify-between">
              <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-rose-500" /> Business Location</span>
              <button
                type="button"
                onClick={handleUseMyLocation}
                disabled={usingGeo}
                className="text-primary-600 hover:text-primary-700 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
              >
                {usingGeo ? <Loader2 className="w-3 h-3 animate-spin" /> : <Navigation className="w-3 h-3" />}
                📍 Use My Location
              </button>
            </label>
            <div className="relative">
              <input
                type="text"
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                placeholder="e.g. Hyderabad or Kukatpally, Hyderabad"
                className="w-full p-3 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 text-xs font-semibold text-slate-800 transition-all"
              />
            </div>
          </div>
        </div>

        {/* Search Radius & Action Buttons */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pt-4 border-t border-slate-100">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Search Radius:</span>
            {[5, 10, 25, 50].map((r) => (
              <button
                key={r}
                onClick={() => {
                  setRadiusKm(r);
                  runDiscoverySearch(locationName, r);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  radiusKm === r
                    ? 'bg-primary-600 text-white shadow-md'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {r} km
              </button>
            ))}
          </div>

          <button
            onClick={() => runDiscoverySearch()}
            disabled={loading}
            className="w-full md:w-auto px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-primary-400" />
                Searching Local Places...
              </>
            ) : (
              <>
                <Search className="w-4 h-4 text-amber-400" />
                Find Nearby Potential Suppliers
              </>
            )}
          </button>
        </div>
      </div>

      {/* Loading Skeleton State */}
      {loading && (
        <div className="bg-slate-900 rounded-3xl p-12 text-center text-white border border-slate-800 shadow-2xl relative overflow-hidden">
          <div className="flex flex-col items-center space-y-4 max-w-md mx-auto">
            <div className="w-14 h-14 rounded-2xl bg-primary-600/20 border border-primary-500/40 flex items-center justify-center text-primary-400 animate-spin">
              <Compass className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold">Discovering Nearby Suppliers</h3>
            <p className="text-xs text-slate-400 font-medium">Scanning Google Places & local commercial directories within {radiusKm} km of {locationName}...</p>
          </div>
        </div>
      )}

      {/* Results View */}
      {!loading && discoveryData && (
        <div className="space-y-8 animate-in fade-in duration-300">
          
          {/* Best Nearby Match AI Showcase Banner */}
          {bestMatch && bestMatch.supplier && (
            <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 rounded-3xl border border-indigo-500/30 text-white p-8 shadow-2xl relative overflow-hidden">
              <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 pb-6 border-b border-slate-800/80">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/20 border border-amber-500/40 rounded-full text-amber-300 text-xs font-bold tracking-wider uppercase">
                    <Trophy className="w-4 h-4 text-amber-400" />
                    🤖 Best Nearby Match
                  </div>
                  <h2 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
                    {bestMatch.supplier.supplierName}
                    <span className="text-xs font-semibold px-3 py-1 bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 rounded-full">
                      📍 {bestMatch.supplier.distanceKm} km away
                    </span>
                  </h2>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300 font-medium">
                    <span className="flex items-center gap-1.5 text-amber-300">
                      <Star className="w-4 h-4 fill-amber-300" />
                      Google Rating: {bestMatch.supplier.googleRating} / 5 ({bestMatch.supplier.userRatingsTotal || 80} reviews)
                    </span>
                    <span className="text-slate-500">•</span>
                    <span className="text-slate-300">
                      Address: <strong className="text-white">{bestMatch.supplier.address}</strong>
                    </span>
                  </div>
                </div>

                {/* Smart Match Score Badge */}
                <div className="bg-slate-800/90 border border-slate-700/80 p-5 rounded-2xl text-center min-w-[150px] shadow-xl backdrop-blur-md">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Our Smart Match Score</div>
                  <div className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-indigo-300">
                    {bestMatch.supplier.smartMatchScore}
                    <span className="text-base font-normal text-slate-400">/100</span>
                  </div>
                </div>
              </div>

              {/* Rationale Explanation */}
              <div className="my-6 p-4 rounded-2xl bg-indigo-950/60 border border-indigo-500/30 text-xs font-medium text-slate-200">
                💬 <strong>Smart Recommendation Rationale:</strong> {bestMatch.explanation}
              </div>

              {/* Quick Actions */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href={`tel:${bestMatch.supplier.phone}`}
                  className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl transition-colors flex items-center gap-2 border border-slate-700"
                >
                  <Phone className="w-3.5 h-3.5 text-emerald-400" />
                  Call ({bestMatch.supplier.phone})
                </a>
                <a
                  href={`https://wa.me/${bestMatch.supplier.phone?.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hello, I am looking for quotations for ${material}.`)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition-colors flex items-center gap-2"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  WhatsApp
                </a>
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(bestMatch.supplier.address)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl transition-colors flex items-center gap-2 border border-slate-700"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-indigo-400" />
                  Google Directions
                </a>
                <button
                  onClick={() => handleOpenAddModal(bestMatch.supplier)}
                  className="px-5 py-2.5 bg-gradient-to-r from-primary-600 to-indigo-600 hover:from-primary-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer ml-auto"
                >
                  <Plus className="w-4 h-4" />
                  ➕ Add to My Suppliers
                </button>
              </div>
            </div>
          )}

          {/* Interactive Map Visualizer */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
              <div>
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Compass className="w-5 h-5 text-primary-600" />
                  Interactive Supplier Map ({discoveryData.suppliers?.length || 0} Nearby Businesses Found)
                </h3>
                <p className="text-xs text-slate-500">Showing potential local suppliers around {locationName}</p>
              </div>
              <div className="text-xs font-semibold px-3 py-1 bg-slate-100 border border-slate-200 rounded-full text-slate-600">
                {discoveryData.isLiveGoogleData ? '🟢 Live Google Places API Data' : '🟡 Smart Local Supplier Discovery Mode'}
              </div>
            </div>

            {/* Custom Interactive Map Graphic View */}
            <div className="h-80 bg-slate-950 rounded-2xl border border-slate-800 relative overflow-hidden p-6 flex flex-col justify-between text-white">
              {/* Grid pattern background */}
              <div className="absolute inset-0 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:16px_16px] opacity-40"></div>

              {/* Map User Center Marker */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-10">
                <div className="w-8 h-8 rounded-full bg-primary-600/30 border-2 border-primary-500 flex items-center justify-center animate-ping absolute"></div>
                <div className="w-8 h-8 rounded-full bg-primary-600 border-2 border-white flex items-center justify-center shadow-lg relative z-10">
                  <Navigation className="w-4 h-4 text-white" />
                </div>
                <span className="bg-slate-900/90 text-[10px] font-bold px-2 py-0.5 rounded border border-slate-700 mt-1 shadow text-slate-200">Your Business Location</span>
              </div>

              {/* Placed Supplier Pin Icons */}
              {suppliersList.map((sup: any, idx: number) => {
                // Map positioning calculation around center
                const offsets = [
                  { top: '25%', left: '35%' },
                  { top: '30%', left: '70%' },
                  { top: '65%', left: '30%' },
                  { top: '70%', left: '65%' },
                  { top: '20%', left: '55%' }
                ];
                const pos = offsets[idx % offsets.length];
                const isSelected = selectedSupplierPin?.placeId === sup.placeId;

                return (
                  <div
                    key={sup.placeId}
                    style={pos}
                    onClick={() => setSelectedSupplierPin(sup)}
                    className={`absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer z-20 transition-all ${
                      isSelected ? 'scale-125 z-30' : 'hover:scale-110'
                    }`}
                  >
                    <div className={`p-2 rounded-xl border flex items-center gap-1.5 shadow-xl backdrop-blur-md ${
                      isSelected
                        ? 'bg-emerald-500 text-white border-white ring-4 ring-emerald-500/30'
                        : 'bg-slate-900/90 text-slate-200 border-slate-700 hover:border-emerald-400'
                    }`}>
                      <MapPin className="w-3.5 h-3.5 text-amber-300" />
                      <div className="text-[10px] font-bold truncate max-w-[120px]">{sup.supplierName}</div>
                      <span className="text-[9px] bg-black/40 px-1 rounded">{sup.distanceKm}km</span>
                    </div>
                  </div>
                );
              })}

              {/* Map Footer Information */}
              <div className="relative z-10 flex justify-between items-end">
                <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800 backdrop-blur-sm max-w-sm">
                  <div className="text-[10px] text-slate-400 font-bold uppercase">Selected Supplier Details:</div>
                  <div className="text-xs font-bold text-white mt-0.5">{selectedSupplierPin?.supplierName || 'Click a pin on the map'}</div>
                  <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-1">
                    <span>📍 {selectedSupplierPin?.distanceKm} km</span>
                    <span>⭐ {selectedSupplierPin?.googleRating} Google Rating</span>
                    <span className="text-emerald-400 font-bold">Match: {selectedSupplierPin?.smartMatchScore}/100</span>
                  </div>
                </div>

                <div className="text-[11px] text-slate-400 bg-slate-900/80 px-3 py-1.5 rounded-lg border border-slate-800">
                  Search Radius: <strong>{radiusKm} km</strong>
                </div>
              </div>
            </div>
          </div>

          {/* Supplier Cards List & Filter Controls */}
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="text-xl font-bold text-slate-900">Discovered Nearby Potential Suppliers</h3>
                <p className="text-xs text-slate-500">Ranked by our transparent Smart Match Score</p>
              </div>

              {/* Filter controls */}
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                  <Filter className="w-3.5 h-3.5 text-slate-400" />
                  Min Rating:
                </div>
                <select
                  value={filterMinRating}
                  onChange={(e) => setFilterMinRating(Number(e.target.value))}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 bg-white"
                >
                  <option value={0}>All Ratings</option>
                  <option value={4.0}>⭐ 4.0 & above</option>
                  <option value={4.5}>⭐ 4.5 & above</option>
                </select>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filterOpenOnly}
                    onChange={(e) => setFilterOpenOnly(e.target.checked)}
                    className="rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                  />
                  Open Now
                </label>
              </div>
            </div>

            {/* Supplier Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {suppliersList.map((sup: any, idx: number) => {
                const isWinner = bestMatch?.supplier?.placeId === sup.placeId;

                return (
                  <div
                    key={sup.placeId}
                    className={`bg-white rounded-3xl p-6 border-2 transition-all flex flex-col justify-between space-y-4 ${
                      isWinner ? 'border-emerald-500 shadow-md ring-2 ring-emerald-500/20' : 'border-slate-200 shadow-sm hover:border-slate-300'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            {isWinner && (
                              <span className="px-2.5 py-0.5 bg-emerald-500 text-white text-[10px] font-bold rounded-full uppercase tracking-wider flex items-center gap-1">
                                <Trophy className="w-3 h-3" /> Best Match
                              </span>
                            )}
                            <span className="text-xs font-bold text-slate-400">Rank #{idx + 1}</span>
                          </div>
                          <h4 className="text-lg font-bold text-slate-900">{sup.supplierName}</h4>
                          <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3.5 h-3.5 text-rose-500 flex-shrink-0" />
                            {sup.address}
                          </p>
                        </div>

                        {/* Match Score */}
                        <div className="text-right flex-shrink-0 bg-slate-50 p-2.5 rounded-2xl border border-slate-200">
                          <div className="text-[9px] font-bold text-slate-400 uppercase">Smart Match Score</div>
                          <div className="text-xl font-black text-slate-900">{sup.smartMatchScore}<span className="text-xs font-normal text-slate-400">/100</span></div>
                        </div>
                      </div>

                      {/* Badges */}
                      <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                        <span className="px-2.5 py-1 bg-amber-50 text-amber-700 font-bold rounded-lg border border-amber-200 flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          Google: {sup.googleRating} / 5
                        </span>
                        <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 font-bold rounded-lg border border-indigo-200">
                          📍 {sup.distanceKm} km away
                        </span>
                        <span className={`px-2.5 py-1 font-bold rounded-lg border ${
                          sup.openNow
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-slate-100 text-slate-500 border-slate-200'
                        }`}>
                          {sup.openNow ? '🟢 Open Now' : '🔴 Closed Now'}
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="pt-4 border-t border-slate-100 space-y-3">
                      <div className="grid grid-cols-3 gap-2 text-xs">
                        <a
                          href={`tel:${sup.phone}`}
                          className="p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-center font-bold text-slate-700 flex items-center justify-center gap-1 transition-colors"
                        >
                          <Phone className="w-3.5 h-3.5 text-emerald-600" /> Call
                        </a>
                        <a
                          href={`https://wa.me/${sup.phone?.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hello, I am inquiring about supplier availability for ${material}.`)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="p-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl text-center font-bold text-emerald-700 flex items-center justify-center gap-1 transition-colors"
                        >
                          <MessageSquare className="w-3.5 h-3.5 text-emerald-600" /> WhatsApp
                        </a>
                        <a
                          href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(sup.address)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-center font-bold text-slate-700 flex items-center justify-center gap-1 transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5 text-indigo-600" /> Directions
                        </a>
                      </div>

                      <button
                        onClick={() => handleOpenAddModal(sup)}
                        className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Plus className="w-4 h-4 text-emerald-400" />
                        ➕ Add to My Suppliers
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ADD SUPPLIER MODAL */}
      {addModalSupplier && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-100 animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <div>
                <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-primary-600" />
                  Add Discovered Supplier
                </h3>
                <p className="text-xs text-slate-500">Onboard vendor into Automated Vendor & Procurement Management System network</p>
              </div>
              <button
                onClick={() => setAddModalSupplier(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSupplier} className="p-6 space-y-4">
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs font-semibold text-amber-800 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <span>
                  This supplier will be added with <strong>Source: Smart Supplier Discovery</strong> and status <strong>New / Not Yet Verified</strong>.
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Supplier Business Name *</label>
                <input
                  type="text"
                  value={addForm.supplierName}
                  onChange={(e) => setAddForm({ ...addForm, supplierName: e.target.value })}
                  className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-primary-500 text-xs font-semibold"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Contact Person</label>
                  <input
                    type="text"
                    value={addForm.contactPerson}
                    onChange={(e) => setAddForm({ ...addForm, contactPerson: e.target.value })}
                    className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-primary-500 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Phone Number *</label>
                  <input
                    type="text"
                    value={addForm.phone}
                    onChange={(e) => setAddForm({ ...addForm, phone: e.target.value })}
                    className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-primary-500 text-xs font-semibold"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Email Address</label>
                <input
                  type="email"
                  value={addForm.email}
                  onChange={(e) => setAddForm({ ...addForm, email: e.target.value })}
                  className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-primary-500 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Location Address *</label>
                <input
                  type="text"
                  value={addForm.location}
                  onChange={(e) => setAddForm({ ...addForm, location: e.target.value })}
                  className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-primary-500 text-xs font-semibold"
                  required
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setAddModalSupplier(null)}
                  className="px-4 py-2.5 text-slate-600 hover:bg-slate-100 rounded-xl text-xs font-bold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addingSupplier}
                  className="bg-primary-600 hover:bg-primary-700 text-white px-5 py-2.5 rounded-xl text-xs font-bold transition-colors flex items-center gap-2 disabled:opacity-50"
                >
                  {addingSupplier ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                  Save Supplier
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
