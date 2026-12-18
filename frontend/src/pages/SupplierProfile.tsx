import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Star, ShieldCheck, Mail, Phone, MapPin, Building, Loader2 } from 'lucide-react';
import api from '../services/api';

export default function SupplierProfile() {
  const { id } = useParams();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSupplier = async () => {
      try {
        const res = await api.get(`/suppliers/${id}`);
        setData(res.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchSupplier();
  }, [id]);

  if (loading) {
    return (
      <div className="p-12 text-center text-slate-500 flex items-center justify-center gap-2">
        <Loader2 className="w-4 h-4 animate-spin text-primary-500" />
        <span className="text-xs font-semibold">Loading supplier profile...</span>
      </div>
    );
  }

  if (!data || !data.supplier) return <div className="p-8 text-center text-rose-500 text-xs font-bold">Supplier not found.</div>;

  const { supplier, performance } = data;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <Link to="/suppliers" className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-900 mb-4 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Suppliers Directory
        </Link>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">{supplier.supplierName}</h1>
            <div className="flex items-center gap-3 mt-1 text-slate-500 text-xs font-medium">
              <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-rose-500" /> {supplier.location}</span>
              <span className={`px-2.5 py-0.5 text-[11px] font-extrabold rounded-full border ${
                supplier.status === 'Active' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-700 border-slate-200'
              }`}>
                {supplier.status}
              </span>
            </div>
          </div>
          <Link 
            to={`/quotations?supplier=${supplier._id}`}
            className="bg-primary-500 hover:bg-primary-600 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md shadow-primary-500/20"
          >
            Request Quotation
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Contact Info */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-4">
          <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
            <Building className="w-4 h-4 text-primary-500" />
            Supplier Contact Details
          </h3>
          <div className="space-y-4 text-xs">
            <div>
              <p className="text-slate-400 font-bold uppercase text-[10px] mb-0.5">Contact Person</p>
              <p className="font-bold text-slate-800">{supplier.contactPerson}</p>
            </div>
            <div>
              <p className="text-slate-400 font-bold uppercase text-[10px] mb-0.5 flex items-center gap-1"><Phone className="w-3 h-3 text-primary-500"/> Phone</p>
              <p className="font-semibold text-slate-700">{supplier.phone}</p>
            </div>
            <div>
              <p className="text-slate-400 font-bold uppercase text-[10px] mb-0.5 flex items-center gap-1"><Mail className="w-3 h-3 text-primary-500"/> Email</p>
              <p className="font-semibold text-slate-700">{supplier.email || 'N/A'}</p>
            </div>
            <div>
              <p className="text-slate-400 font-bold uppercase text-[10px] mb-0.5">Payment Terms</p>
              <span className="bg-slate-100 text-slate-800 px-2.5 py-1 rounded-md text-xs font-bold inline-block">
                {supplier.paymentTerms}
              </span>
            </div>
            <div>
              <p className="text-slate-400 font-bold uppercase text-[10px] mb-1.5">Supplied Categories</p>
              <div className="flex flex-wrap gap-1.5">
                {supplier.categories.map((c: string) => (
                  <span key={c} className="bg-primary-50 text-primary-700 border border-primary-100 px-2.5 py-0.5 rounded-md text-xs font-bold">
                    {c}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Performance Overview */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-6">
            <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Performance Metrics Overview
            </h3>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Rating</span>
                <div className="flex items-center justify-center gap-1 text-2xl font-black text-slate-900 mt-1">
                  <Star className="w-4 h-4 text-amber-400 fill-amber-400" /> {supplier.rating}
                </div>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Reliability Score</span>
                <div className="text-2xl font-black text-emerald-600 mt-1">
                  {supplier.reliabilityScore}%
                </div>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Total Orders</span>
                <div className="text-2xl font-black text-slate-900 mt-1">
                  {performance?.totalOrders || 0}
                </div>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Avg. Delivery</span>
                <div className="text-2xl font-black text-slate-900 mt-1">
                  {performance?.averageDeliveryDays || 0} <span className="text-xs text-slate-400 font-normal">days</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-4">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Detailed Scoring Breakdown</h4>
              <div className="space-y-3.5">
                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span className="text-slate-600">Quality Score</span>
                    <span className="font-bold text-slate-900">{performance?.qualityScore || 0}/100</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2">
                    <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${performance?.qualityScore || 0}%` }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span className="text-slate-600">Delivery Reliability</span>
                    <span className="font-bold text-slate-900">{performance?.deliveryScore || 0}/100</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2">
                    <div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${performance?.deliveryScore || 0}%` }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span className="text-slate-600">Price Competitiveness</span>
                    <span className="font-bold text-slate-900">{performance?.priceScore || 0}/100</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2">
                    <div className="bg-primary-500 h-2 rounded-full" style={{ width: `${performance?.priceScore || 0}%` }}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
