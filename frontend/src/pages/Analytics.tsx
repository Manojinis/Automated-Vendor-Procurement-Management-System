import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Loader2, TrendingUp, DollarSign } from 'lucide-react';
import api from '../services/api';

const SAAS_COLORS = ['#f97316', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'];

export default function Analytics() {
  const [data, setData] = useState<any>({ spendBySupplier: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/analytics/spend')
      .then(res => setData(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Procurement Analytics</h1>
        <p className="text-slate-500 text-xs font-medium mt-0.5">Analyze spending distribution, supplier performance metrics, and cost trends.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Spend by Supplier Chart */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-4">
          <div className="flex justify-between items-center pb-3 border-b border-slate-100">
            <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary-500" /> Top Spend by Supplier
            </h2>
            <span className="text-[11px] font-bold text-slate-400">Live Breakdown</span>
          </div>

          {loading ? (
            <div className="h-80 flex items-center justify-center text-slate-500">
              <div className="flex justify-center items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-primary-500" />
                <span className="text-xs font-semibold">Loading chart...</span>
              </div>
            </div>
          ) : data.spendBySupplier.length === 0 ? (
            <div className="h-80 flex items-center justify-center text-slate-400 text-xs font-semibold">No spend data available</div>
          ) : (
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.spendBySupplier} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
                  <XAxis type="number" tickFormatter={(val) => `₹${val/1000}k`} stroke="#94a3b8" tick={{fontSize: 11, fontWeight: 600}} />
                  <YAxis dataKey="name" type="category" width={130} tick={{fontSize: 11, fontWeight: 600}} stroke="#94a3b8" />
                  <Tooltip formatter={(value) => [`₹${Number(value ?? 0).toLocaleString()}`, 'Spend']} cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', fontSize: '12px'}} />
                  <Bar dataKey="value" fill="#f97316" radius={[0, 6, 6, 0]}>
                    {data.spendBySupplier.map((_entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={SAAS_COLORS[index % SAAS_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Spend by Category */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-4">
          <div className="flex justify-between items-center pb-3 border-b border-slate-100">
            <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-emerald-600" /> Spend by Category (Projection)
            </h2>
            <span className="text-[11px] font-bold text-slate-400">Share Distribution</span>
          </div>

          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={[
                    { name: 'Glass', value: 450000 },
                    { name: 'Hardware', value: 300000 },
                    { name: 'Decor', value: 200000 },
                    { name: 'Electrical', value: 50000 }
                  ]}
                  cx="50%"
                  cy="50%"
                  innerRadius={75}
                  outerRadius={115}
                  fill="#8884d8"
                  paddingAngle={4}
                  dataKey="value"
                  label={({name, percent}) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                >
                  {[1,2,3,4].map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={SAAS_COLORS[index % SAAS_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`₹${Number(value ?? 0).toLocaleString()}`, 'Spend']} contentStyle={{borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', fontSize: '12px'}} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
}
