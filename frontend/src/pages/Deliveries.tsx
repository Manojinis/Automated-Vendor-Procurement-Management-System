import { useEffect, useState } from 'react';
import { Truck, AlertTriangle, CheckCircle2, Clock, Loader2 } from 'lucide-react';
import api from '../services/api';
import { format, isPast, isToday } from 'date-fns';

export default function Deliveries() {
  const [deliveries, setDeliveries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/deliveries')
      .then(res => setDeliveries(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const getStatusIcon = (status: string, expectedDate: string) => {
    if (status === 'Delivered') return <CheckCircle2 className="w-5 h-5 text-emerald-500" />;
    if (status === 'Delayed' || (status !== 'Delivered' && isPast(new Date(expectedDate)) && !isToday(new Date(expectedDate)))) {
      return <AlertTriangle className="w-5 h-5 text-rose-500" />;
    }
    if (status === 'In Transit') return <Truck className="w-5 h-5 text-blue-500" />;
    return <Clock className="w-5 h-5 text-amber-500" />;
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Delivery Tracking</h1>
        <p className="text-slate-500 text-xs font-medium mt-0.5">Monitor incoming shipments, lead times, and track delivery delays.</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500">
            <div className="flex justify-center items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-primary-500" />
              <span className="text-xs font-semibold">Loading deliveries...</span>
            </div>
          </div>
        ) : deliveries.length === 0 ? (
          <div className="p-12 text-center text-slate-400 text-xs font-semibold">No active deliveries.</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {deliveries.map(delivery => {
              const expected = new Date(delivery.expectedDate);
              const isDelayed = delivery.status !== 'Delivered' && isPast(expected) && !isToday(expected);
              
              return (
                <div key={delivery._id} className={`p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors hover:bg-slate-50/80 ${isDelayed ? 'bg-rose-50/20' : ''}`}>
                  <div className="flex items-start gap-4">
                    <div className={`mt-0.5 p-2.5 rounded-xl border ${isDelayed ? 'bg-rose-50 border-rose-200' : 'bg-slate-50 border-slate-200'}`}>
                      {getStatusIcon(delivery.status, delivery.expectedDate)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <h3 className="font-extrabold text-sm text-slate-900">{delivery.purchaseOrderId?.poNumber || 'PO'}</h3>
                        <span className="text-slate-300 text-xs">•</span>
                        <span className="text-slate-700 text-xs font-semibold">{delivery.supplierId?.supplierName || 'Supplier'}</span>
                      </div>
                      <p className="text-xs text-slate-500">
                        Status: <span className="font-bold text-slate-800">{delivery.status}</span>
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex flex-col md:items-end text-xs">
                    <div className="text-slate-400 font-semibold mb-0.5">Expected Delivery</div>
                    <div className={`font-extrabold ${isDelayed ? 'text-rose-600' : 'text-slate-900'}`}>
                      {format(expected, 'MMM dd, yyyy')}
                    </div>
                    {isDelayed && (
                      <div className="text-[10px] text-rose-700 font-extrabold mt-1 flex items-center gap-1 bg-rose-100 px-2.5 py-0.5 rounded-md border border-rose-200">
                        <AlertTriangle className="w-3 h-3" /> Overdue
                      </div>
                    )}
                  </div>
                  
                  <div className="w-full md:w-auto">
                    <select 
                      defaultValue={delivery.status}
                      className="w-full md:w-auto border border-slate-300 rounded-xl px-3.5 py-2 text-xs bg-slate-50 focus:bg-white focus:ring-2 focus:ring-primary-500/50 font-bold text-slate-800 cursor-pointer"
                    >
                      <option value="Pending">Pending</option>
                      <option value="In Transit">In Transit</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Delayed">Delayed</option>
                    </select>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
