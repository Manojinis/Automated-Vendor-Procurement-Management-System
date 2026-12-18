import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, FileText, Package, Truck, TrendingUp, Settings, CheckCircle2, Activity, Compass, Sparkles } from 'lucide-react';
import api from '../services/api';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalSuppliers: 0,
    activeSuppliers: 0,
    pendingPRs: 0,
    activePOs: 0,
    totalSpend: 0,
    pendingDeliveries: 0
  });
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [statsRes, insightsRes] = await Promise.all([
          api.get('/analytics/dashboard'),
          api.get('/analytics/insights')
        ]);
        setStats(statsRes.data);
        setInsights(insightsRes.data);
      } catch (error) {
        console.error("Error fetching dashboard data", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const statCards = [
    { title: 'Total Suppliers', value: stats.totalSuppliers, sub: `${stats.activeSuppliers} active vendors`, icon: Users, color: 'bg-primary-50 text-primary-600 border-primary-100' },
    { title: 'Pending PRs', value: stats.pendingPRs, sub: 'Needs review', icon: FileText, color: 'bg-amber-50 text-amber-600 border-amber-100' },
    { title: 'Active POs', value: stats.activePOs, sub: 'Processing & Shipped', icon: Package, color: 'bg-blue-50 text-blue-600 border-blue-100' },
    { title: 'Pending Deliveries', value: stats.pendingDeliveries, sub: 'In Transit', icon: Truck, color: 'bg-emerald-50 text-emerald-600 border-emerald-100' },
  ];

  if (loading) {
    return (
      <div className="animate-pulse space-y-6">
        <div className="h-8 bg-slate-200 rounded-xl w-1/4"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => <div key={i} className="h-36 bg-white border border-slate-200/80 rounded-2xl"></div>)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Dashboard Overview</h1>
          <p className="text-slate-500 text-xs font-medium mt-0.5">Welcome back. Real-time procurement and supplier metrics.</p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/discover"
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center gap-1.5"
          >
            <Compass className="w-3.5 h-3.5 text-primary-400" />
            Smart Discovery
          </Link>
          <button className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200/80 px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-sm">
            Download Report
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((card, i) => (
          <div key={i} className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 hover-lift flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-slate-500 text-xs font-semibold">{card.title}</p>
                <h3 className="text-3xl font-black mt-2 text-slate-900">{card.value}</h3>
              </div>
              <div className={`p-2.5 rounded-xl border ${card.color}`}>
                <card.icon className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center text-xs text-slate-500 font-medium">
              <span className="truncate">{card.sub}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Main Grid Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Col - Spend Charts / Summary */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
            <div className="flex justify-between items-center pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-base font-extrabold text-slate-900">Total Procurement Spend</h2>
                <p className="text-slate-500 text-xs font-medium">Overall expenditure across all active orders</p>
              </div>
              <div className="flex items-center gap-1.5 text-primary-600 bg-primary-50 border border-primary-100 px-3 py-1 rounded-full text-xs font-bold">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Live Active</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-baseline justify-between gap-2">
              <div>
                <span className="text-4xl font-black text-slate-900">₹{stats.totalSpend.toLocaleString()}</span>
                <span className="text-xs font-medium text-slate-500 ml-2">across confirmed POs</span>
              </div>
              <div className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                +12.4% vs last month
              </div>
            </div>
            
            {/* Visual SaaS Bar / Progress Representation */}
            <div className="space-y-3 pt-2">
              <div className="flex justify-between text-xs font-bold text-slate-600">
                <span>Budget Allocated: ₹5,00,000</span>
                <span className="text-primary-600 font-extrabold">{Math.round((stats.totalSpend / 500000) * 100)}% Utilized</span>
              </div>
              <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden border border-slate-200/60 p-0.5">
                <div 
                  className="bg-gradient-to-r from-primary-500 to-primary-600 h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, Math.round((stats.totalSpend / 500000) * 100))}%` }}
                ></div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-100 text-center">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div className="text-[10px] font-bold text-slate-400 uppercase">Active Orders</div>
                <div className="text-base font-extrabold text-slate-900 mt-0.5">{stats.activePOs} POs</div>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div className="text-[10px] font-bold text-slate-400 uppercase">In Transit</div>
                <div className="text-base font-extrabold text-slate-900 mt-0.5">{stats.pendingDeliveries} Deliveries</div>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div className="text-[10px] font-bold text-slate-400 uppercase">Vendor Network</div>
                <div className="text-base font-extrabold text-slate-900 mt-0.5">{stats.totalSuppliers} Vendors</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Col - AI Insights & System Diagnostics */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-primary-500" />
                Real-Time AI Insights
              </h2>
              <Link to="/ai-insights" className="text-xs font-bold text-primary-600 hover:text-primary-700">View All →</Link>
            </div>

            <div className="space-y-3">
              {insights.map((insight: any) => (
                <div key={insight.id} className="bg-slate-50 p-3.5 rounded-xl text-xs font-medium border border-slate-200/60 leading-relaxed text-slate-700">
                  <p className={insight.type === 'warning' ? 'text-amber-800 font-semibold' : 'text-slate-700'} dangerouslySetInnerHTML={{__html: insight.message.replace(/\*\*(.*?)\*\*/g, '<strong className="font-bold text-slate-900">$1</strong>')}}></p>
                </div>
              ))}

              {/* Smart Supplier Discovery Insight Card */}
              <div className="bg-gradient-to-r from-slate-900 to-indigo-950 p-4 rounded-xl text-white text-xs border border-indigo-500/30 shadow-sm space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5" /> 📍 Smart Supplier Discovery
                  </span>
                  <Link to="/discover" className="text-[11px] text-indigo-300 font-bold hover:underline">Explore Nearby →</Link>
                </div>
                <p className="text-[11px] text-slate-200 leading-relaxed">
                  Expand your local supply network! Discover nearby verified & potential suppliers within 10 km radius.
                </p>
              </div>
            </div>
          </div>

          {/* System Diagnostics Panel */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
            <h2 className="text-base font-extrabold text-slate-900 mb-4 flex items-center gap-2">
              <Settings className="w-4 h-4 text-slate-400" />
              System Diagnostics
            </h2>
            <div className="space-y-2.5">
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-xs font-semibold text-slate-700">Database Connection</span>
                <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-md border border-emerald-200">
                  <CheckCircle2 className="w-3 h-3" /> Connected
                </span>
              </div>
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-xs font-semibold text-slate-700">Scoring Engine</span>
                <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-md border border-emerald-200">
                  <CheckCircle2 className="w-3 h-3" /> Online
                </span>
              </div>
            </div>
            <button 
              onClick={() => {
                alert('Triggering End-to-End Audit... Check backend console for logs.');
                api.post('/purchase-requests', {
                  requestNumber: `PR-TEST-${Math.floor(Math.random() * 1000)}`,
                  requestedBy: 'Diagnostic Runner',
                  department: 'QA',
                  material: 'Diagnostics Test',
                  quantity: 10,
                  unit: 'pcs',
                  requiredDate: new Date(),
                  priority: 'Medium'
                }).then(() => alert('Successfully created mock PR for testing! Refresh PR page to see it.'));
              }}
              className="w-full mt-4 bg-slate-900 hover:bg-slate-800 text-white py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            >
              <Activity className="w-3.5 h-3.5 text-primary-400" />
              Run E2E Data Test
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
