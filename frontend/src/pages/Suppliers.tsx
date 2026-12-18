import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Star, ShieldCheck, MapPin, X, Loader2, Building2 } from 'lucide-react';
import api from '../services/api';

interface Supplier {
  _id: string;
  supplierName: string;
  contactPerson: string;
  phone: string;
  email?: string;
  location: string;
  categories: string[];
  rating: number;
  reliabilityScore: number;
  status: string;
  source?: string;
  verificationStatus?: string;
}

export default function Suppliers() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    supplierName: '',
    contactPerson: '',
    phone: '',
    email: '',
    location: 'Mumbai, Maharashtra',
    categories: 'Glass, Hardware',
    paymentTerms: 'Net 30',
    rating: 4.5,
    reliabilityScore: 90,
    status: 'Active'
  });

  const fetchSuppliers = async () => {
    try {
      const res = await api.get('/suppliers');
      setSuppliers(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const handleAddSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.supplierName || !formData.contactPerson || !formData.phone || !formData.location) {
      alert('Please fill out all required fields.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        categories: formData.categories.split(',').map(c => c.trim()).filter(Boolean)
      };

      await api.post('/suppliers', payload);
      setShowModal(false);
      setFormData({
        supplierName: '',
        contactPerson: '',
        phone: '',
        email: '',
        location: 'Mumbai, Maharashtra',
        categories: 'Glass, Hardware',
        paymentTerms: 'Net 30',
        rating: 4.5,
        reliabilityScore: 90,
        status: 'Active'
      });
      await fetchSuppliers();
    } catch (error: any) {
      console.error(error);
      alert(error.response?.data?.message || 'Failed to add supplier.');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredSuppliers = suppliers.filter(s => {
    const matchesSearch = s.supplierName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.categories.join(' ').toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.location.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = !categoryFilter || s.categories.some(c => c.toLowerCase().includes(categoryFilter.toLowerCase()));
    
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Suppliers Directory</h1>
          <p className="text-slate-500 text-xs font-medium mt-0.5">Manage your active vendor profiles, metrics, and relationships.</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-primary-500 hover:bg-primary-600 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md shadow-primary-500/20 flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Supplier
        </button>
      </div>

      {/* Search and Filters Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-3 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search suppliers by name, category, or location..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200/80 bg-slate-50/50 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:bg-white transition-all"
          />
        </div>
        <select 
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="w-full sm:w-auto border border-slate-200/80 rounded-xl px-4 py-2 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/50 text-slate-700 text-xs font-semibold"
        >
          <option value="">All Categories</option>
          <option value="Glass">Glass</option>
          <option value="Hardware">Hardware</option>
          <option value="Decor">Decor</option>
          <option value="Metal">Metal</option>
          <option value="Electrical">Electrical</option>
        </select>
      </div>

      {/* Suppliers Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map(i => <div key={i} className="h-56 bg-white border border-slate-200/80 rounded-2xl animate-pulse"></div>)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSuppliers.map(supplier => (
            <Link key={supplier._id} to={`/suppliers/${supplier._id}`} className="block group">
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover-lift h-full flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-extrabold text-base text-slate-900 group-hover:text-primary-600 transition-colors flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-primary-500" />
                        {supplier.supplierName}
                      </h3>
                      <div className="flex items-center gap-1 text-slate-500 text-xs mt-1 font-medium">
                        <MapPin className="w-3.5 h-3.5 text-rose-500" /> {supplier.location}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className={`px-2.5 py-0.5 text-[11px] font-extrabold rounded-full border ${
                        supplier.status === 'Active' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}>
                        {supplier.status}
                      </span>
                      {supplier.source === 'smart_discovery' && (
                        <span className="px-2 py-0.5 text-[10px] font-extrabold bg-amber-50 text-amber-800 rounded border border-amber-300">
                          Smart Discovery
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {supplier.verificationStatus === 'unverified' && (
                      <span className="bg-rose-50 text-rose-700 border border-rose-200 px-2 py-0.5 rounded text-[10px] font-bold">
                        Unverified
                      </span>
                    )}
                    {supplier.categories.map(cat => (
                      <span key={cat} className="bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-md text-[11px] font-bold">
                        {cat}
                      </span>
                    ))}
                  </div>
                </div>
                
                <div className="border-t border-slate-100 pt-3.5 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-4">
                    <div className="flex flex-col">
                      <span className="text-[10px] text-slate-400 font-bold uppercase mb-0.5">Rating</span>
                      <div className="flex items-center gap-1 font-bold text-slate-900">
                        <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                        {supplier.rating}
                      </div>
                    </div>
                    <div className="flex flex-col border-l border-slate-200 pl-4">
                      <span className="text-[10px] text-slate-400 font-bold uppercase mb-0.5">Reliability</span>
                      <div className="flex items-center gap-1 font-bold text-emerald-600">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        {supplier.reliabilityScore}%
                      </div>
                    </div>
                  </div>
                  <span className="text-primary-600 font-extrabold text-xs group-hover:underline">View Profile →</span>
                </div>
              </div>
            </Link>
          ))}
          
          {filteredSuppliers.length === 0 && (
            <div className="col-span-full py-12 text-center text-slate-400 bg-white rounded-2xl border border-dashed border-slate-300 text-xs font-semibold">
              No suppliers found. Try adjusting your search keywords.
            </div>
          )}
        </div>
      )}

      {/* ADD SUPPLIER MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden border border-slate-200 animate-in fade-in zoom-in duration-200">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">Add New Supplier</h3>
                <p className="text-xs text-slate-500">Register new vendor profile into the system</p>
              </div>
              <button 
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSupplier} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Supplier / Business Name *</label>
                <input 
                  type="text"
                  placeholder="e.g. Apex Glass Innovations"
                  value={formData.supplierName}
                  onChange={(e) => setFormData({...formData, supplierName: e.target.value})}
                  className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-primary-500/50 text-xs font-semibold"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Contact Person *</label>
                  <input 
                    type="text"
                    placeholder="e.g. Rajesh Sharma"
                    value={formData.contactPerson}
                    onChange={(e) => setFormData({...formData, contactPerson: e.target.value})}
                    className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-primary-500/50 text-xs font-semibold"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Phone *</label>
                  <input 
                    type="text"
                    placeholder="+91 98765 43210"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-primary-500/50 text-xs font-semibold"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Email</label>
                  <input 
                    type="email"
                    placeholder="contact@apexglass.com"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-primary-500/50 text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Location / City *</label>
                  <input 
                    type="text"
                    placeholder="e.g. Mumbai, Maharashtra"
                    value={formData.location}
                    onChange={(e) => setFormData({...formData, location: e.target.value})}
                    className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-primary-500/50 text-xs font-semibold"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Categories (comma separated)</label>
                <input 
                  type="text"
                  placeholder="e.g. Glass, Hardware, Aluminium"
                  value={formData.categories}
                  onChange={(e) => setFormData({...formData, categories: e.target.value})}
                  className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-primary-500/50 text-xs font-semibold"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Payment Terms</label>
                  <input 
                    type="text"
                    placeholder="e.g. Net 30"
                    value={formData.paymentTerms}
                    onChange={(e) => setFormData({...formData, paymentTerms: e.target.value})}
                    className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-primary-500/50 text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Rating (1-5)</label>
                  <input 
                    type="number"
                    step="0.1"
                    min="1"
                    max="5"
                    value={formData.rating}
                    onChange={(e) => setFormData({...formData, rating: parseFloat(e.target.value) || 0})}
                    className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-primary-500/50 text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Reliability (%)</label>
                  <input 
                    type="number"
                    min="0"
                    max="100"
                    value={formData.reliabilityScore}
                    onChange={(e) => setFormData({...formData, reliabilityScore: parseInt(e.target.value) || 0})}
                    className="w-full px-3 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-primary-500/50 text-xs font-semibold"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button 
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2.5 text-slate-600 hover:bg-slate-100 rounded-xl text-xs font-bold transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={submitting}
                  className="bg-primary-500 hover:bg-primary-600 text-white px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md shadow-primary-500/20 flex items-center gap-2 disabled:opacity-50"
                >
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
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
