import { useState } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Package, 
  FileText, 
  FileCheck2, 
  Truck, 
  BarChart3,
  Lightbulb,
  LogOut,
  ChevronUp,
  Mail,
  Phone,
  Compass,
  Search,
  Bell,

} from 'lucide-react';
import { cn } from '../utils/cn';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Purchase Requests', path: '/requests', icon: FileText },
  { name: 'Quotations', path: '/quotations', icon: FileCheck2 },
  { name: 'Smart Discovery', path: '/discover', icon: Compass },
  { name: 'Purchase Orders', path: '/orders', icon: Package },
  { name: 'Deliveries', path: '/deliveries', icon: Truck },
  { name: 'Suppliers', path: '/suppliers', icon: Users },
  { name: 'Materials', path: '/materials', icon: Package },
  { name: 'Analytics', path: '/analytics', icon: BarChart3 },
  { name: 'AI Insights', path: '/ai-insights', icon: Lightbulb },
];

export default function MainLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getInitials = (name?: string) => {
    if (!name) return 'AD';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  const getPageTitle = () => {
    const item = NAV_ITEMS.find(i => i.path === location.pathname);
    if (item) return item.name;
    if (location.pathname.startsWith('/suppliers/')) return 'Supplier Profile';
    return 'Automated Vendor & Procurement Management System';
  };

  return (
    <div className="flex h-screen bg-[#f4f5f7] font-sans text-slate-800">
      {/* Left Sidebar */}
      <aside className="w-64 bg-white flex flex-col hidden md:flex border-r border-slate-200/80 shadow-sm relative z-20">
        {/* Branding Header */}
        <div className="p-6 pb-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary-600 to-primary-500 flex items-center justify-center font-extrabold text-white text-base shadow-md shadow-primary-500/25">
              P
            </div>
            <div>
              <h1 className="text-base font-extrabold text-slate-900 tracking-tight leading-tight">Automated Vendor & Procurement Management System</h1>
              <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">Vendor Management</p>
            </div>
          </div>
        </div>

        {/* Navigation Group */}
        <div className="flex-1 px-4 py-4 space-y-6 overflow-y-auto custom-scrollbar">
          <div>
            <div className="px-3 mb-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Main Menu</div>
            <nav className="space-y-1">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) => cn(
                    "flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-200 text-xs font-semibold group",
                    isActive 
                      ? "bg-primary-500 text-white shadow-md shadow-primary-500/20 font-bold" 
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  )}
                >
                  <item.icon className="w-4 h-4 transition-transform group-hover:scale-110" />
                  {item.name}
                </NavLink>
              ))}
            </nav>
          </div>
        </div>
        
        {/* Bottom User Profile Section */}
        <div className="p-4 m-3 relative border-t border-slate-100">
          {showProfileMenu && (
            <div className="absolute bottom-full left-0 right-0 mb-2 p-3 bg-white border border-slate-200 rounded-2xl shadow-xl space-y-2 animate-in fade-in slide-in-from-bottom-2 z-30">
              <div className="px-2 py-1 border-b border-slate-100 pb-2">
                <p className="text-xs font-semibold text-slate-700 flex items-center gap-1.5 truncate">
                  <Mail className="w-3.5 h-3.5 text-primary-500 flex-shrink-0" />
                  {user?.email || 'admin@procuresmart.com'}
                </p>
                <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-1">
                  <Phone className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                  {user?.phone || '9876543210'}
                </p>
              </div>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          )}

          <div
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center justify-between p-2.5 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 cursor-pointer transition-all"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-slate-900 to-slate-700 flex items-center justify-center font-bold text-xs text-white shadow-sm">
                {getInitials(user?.name)}
              </div>
              <div className="text-xs">
                <p className="font-bold text-slate-900 truncate max-w-[100px]">{user?.name || 'Admin User'}</p>
                <p className="text-slate-500 text-[11px] font-medium truncate">{user?.title || 'Head of Procurement'}</p>
              </div>
            </div>
            <ChevronUp className={`w-4 h-4 text-slate-400 transition-transform ${showProfileMenu ? 'rotate-180' : ''}`} />
          </div>
        </div>
      </aside>

      {/* Main Content Viewport */}
      <div className="flex-1 flex flex-col overflow-hidden relative z-0">
        {/* Top Header Bar */}
        <header className="h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/80 flex items-center justify-between px-6 lg:px-8 sticky top-0 z-20">
          <div className="flex items-center gap-4">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 tracking-tight">{getPageTitle()}</h2>
              <p className="text-[11px] text-slate-400 font-medium hidden sm:block">Smart Vendor, Supplier & Procurement Management System</p>
            </div>
          </div>

          {/* Global Search & Action Controls */}
          <div className="flex items-center gap-3">
            {/* Search Input */}
            <div className="relative hidden md:block w-64 lg:w-72">
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-100/80 hover:bg-slate-100 border border-slate-200/80 rounded-xl py-2 pl-9 pr-10 text-xs font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:bg-white transition-all"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
              <kbd className="absolute right-2.5 top-2 px-1.5 py-0.5 text-[9px] font-bold text-slate-400 bg-white border border-slate-200 rounded">⌘F</kbd>
            </div>

            {/* Notification Bell */}
            <button 
              type="button" 
              className="p-2.5 rounded-xl bg-slate-100/80 hover:bg-slate-100 text-slate-600 hover:text-slate-900 border border-slate-200/80 transition-colors relative cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              <span className="w-2 h-2 bg-primary-500 rounded-full absolute top-2 right-2 ring-2 ring-white"></span>
            </button>

            {/* Main Action Button in SaaS Warm Orange Accent */}
            <button
              onClick={() => navigate('/requests')}
              className="px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white font-bold text-xs rounded-xl shadow-md shadow-primary-500/20 transition-all cursor-pointer flex items-center gap-1.5"
            >
              + Create PR
            </button>
          </div>
        </header>

        {/* Page Main Content Area */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8 relative">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
