
import React, { useState, useEffect, useRef } from 'react';
import { Power, ClipboardCheck, Truck, Scale, Snowflake, Box, CheckCircle, Circle, AlertCircle, FileCheck, ArrowRight, ScanLine, Search, X, Map, Navigation, Clock, MapPin, LocateFixed, ChevronDown, ChevronRight, Package, Check, UserCheck, ArrowDownCircle, Filter, Lock, Upload, MessageSquare, Trash2, Bell, Key, Plus, Send, Image as ImageIcon, ArrowLeft, User, Battery, BatteryWarning, Sun, Moon, Users, Ban, LogOut, Thermometer, Activity, ExternalLink, AlertOctagon, Info } from 'lucide-react';
import { FirestoreService } from '../lib/db';

interface ManagerDashboardProps {
  onLogout: () => void;
  toggleTheme?: () => void;
  isDarkMode?: boolean;
}

interface AppNotification {
    id: string;
    type: 'critical' | 'error' | 'success' | 'info';
    title: string;
    message: string;
}

const ManagerDashboard: React.FC<ManagerDashboardProps> = ({ onLogout, toggleTheme, isDarkMode }) => {
  const [currentView, setCurrentView] = useState<'loading' | 'tracking' | 'messages' | 'users'>('loading');
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'PENDING' | 'LOADED' | 'UNLOADED' | 'DELIVERED'>('ALL');
  
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [trucks, setTrucks] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [scanCode, setScanCode] = useState('');

  // Modals
  const [showTruckSelector, setShowTruckSelector] = useState(false);
  const [selectedTruckId, setSelectedTruckId] = useState<string>('T-01');

  useEffect(() => {
    loadData();
    const interval = setInterval(syncTrackingData, 3000);
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    const t = await FirestoreService.getTrucks();
    const o = await FirestoreService.getOrders();
    const u = await FirestoreService.getUsers();
    setTrucks(t);
    setOrders(o);
    setUsers(u);
  };

  const syncTrackingData = async () => {
    const t = await FirestoreService.getTrucks();
    setTrucks(t);
    
    // Check for low battery alerts
    t.forEach(truck => {
      if (truck.batteryLevel < 30) {
        addNotification('critical', 'Alerte Batterie', `Batterie critique sur ${truck.name} (${truck.batteryLevel}%)`);
      }
    });
  };

  const addNotification = (type: AppNotification['type'], title: string, message: string) => {
    // Eviter les doublons de notification critique identiques
    setNotifications(prev => {
        if (type === 'critical' && prev.some(n => n.message === message)) return prev;
        const id = Date.now().toString();
        const newNotif = { id, type, title, message };
        if (type !== 'critical') {
            setTimeout(() => removeNotification(id), 5000);
        }
        return [newNotif, ...prev];
    });
  };

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const renderNotifications = () => {
    if (notifications.length === 0) return null;
    return (
        <div className="mb-6 space-y-2 px-2 animate-in fade-in duration-500">
            {notifications.map(n => {
                const isCritical = n.type === 'critical';
                const isSuccess = n.type === 'success';
                const isError = n.type === 'error';
                
                return (
                    <div 
                        key={n.id} 
                        className={`flex items-start gap-3 p-4 rounded-2xl border shadow-lg transition-all transform animate-in slide-in-from-top-4 ${
                            isCritical 
                            ? 'bg-red-600 text-white border-red-700 ring-4 ring-red-500/20' 
                            : isSuccess
                            ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-100 dark:border-green-800'
                            : isError
                            ? 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border-red-100 dark:border-red-800'
                            : 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border-blue-100 dark:border-blue-800'
                        }`}
                    >
                        <div className={`mt-0.5 ${isCritical ? 'text-white' : ''}`}>
                            {isCritical ? <AlertOctagon size={20} className="animate-pulse" /> : 
                             isSuccess ? <CheckCircle size={20} /> : 
                             isError ? <AlertCircle size={20} /> : <Info size={20} />}
                        </div>
                        <div className="flex-1">
                            <p className={`text-[10px] font-black uppercase tracking-widest ${isCritical ? 'text-red-100' : 'opacity-60'}`}>
                                {n.title}
                            </p>
                            <p className="text-sm font-bold leading-tight">{n.message}</p>
                        </div>
                        <button onClick={() => removeNotification(n.id)} className={`p-1 rounded-full transition-colors ${isCritical ? 'hover:bg-red-700' : 'hover:bg-black/5'}`}>
                            <X size={16} />
                        </button>
                    </div>
                );
            })}
        </div>
    );
  };

  const currentTruck = trucks.find(t => t.id === selectedTruckId) || (trucks.length > 0 ? trucks[0] : null);

  return (
    <div className="flex flex-col h-full w-full bg-[#f9f9fb] dark:bg-[#0B1120] transition-colors duration-300 relative">
      {/* Header */}
      <header className="bg-white dark:bg-[#151F32] px-6 pt-12 pb-4 flex justify-between items-center shadow-sm z-20">
        <div>
           <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-0.5">Manager Dépôt</div>
           <h1 className="text-2xl font-bold text-slate-800 dark:text-white uppercase tracking-tight">
             {currentView === 'loading' ? 'Logistique' : currentView === 'tracking' ? 'GPS Flotte' : 'Messagerie'}
           </h1>
        </div>
        <div className="flex gap-2">
            {toggleTheme && (
                <button onClick={toggleTheme} className="p-2.5 bg-slate-100 dark:bg-slate-800 rounded-full">
                    {isDarkMode ? <Sun size={20} className="text-yellow-500" /> : <Moon size={20} className="text-slate-600" />}
                </button>
            )}
            <button onClick={onLogout} className="p-2.5 bg-slate-100 dark:bg-slate-800 rounded-full hover:bg-red-50 hover:text-red-500">
                <Power size={20} />
            </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto no-scrollbar p-6 relative">
          {renderNotifications()}

          {currentView === 'loading' && (
              <div className="animate-fade-in pb-20 space-y-6">
                  {/* Active Truck Selection */}
                  <button 
                    onClick={() => setShowTruckSelector(true)}
                    className="w-full bg-white dark:bg-[#151F32] p-4 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 flex items-center justify-between"
                  >
                      <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/20 rounded-2xl flex items-center justify-center text-blue-600">
                              <Truck size={24} />
                          </div>
                          <div className="text-left">
                              <span className="text-[10px] font-bold text-slate-400 uppercase">Camion Actif</span>
                              <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                                  {currentTruck?.name || 'Chargement...'} <ChevronDown size={18} />
                              </h3>
                          </div>
                      </div>
                  </button>

                  {/* Scan Area */}
                  <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                          <ScanLine className="text-slate-400" size={20} />
                      </div>
                      <input 
                        type="text" 
                        value={scanCode}
                        onChange={(e) => setScanCode(e.target.value)}
                        placeholder="Scanner Code Colis..."
                        className="w-full pl-12 pr-4 py-5 bg-white dark:bg-[#151F32] rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 outline-none text-xl font-bold uppercase"
                      />
                      <button className="absolute right-3 top-2.5 bottom-2.5 bg-slate-900 dark:bg-blue-600 text-white w-12 rounded-xl flex items-center justify-center">
                          <ArrowRight size={20} />
                      </button>
                  </div>

                  {/* Orders Manifest */}
                  <div className="space-y-3">
                      <div className="flex justify-between items-center px-2">
                          <h3 className="font-bold text-slate-800 dark:text-white">Manifeste Dépôt</h3>
                          <span className="text-[10px] font-bold bg-slate-200 dark:bg-slate-800 px-2 py-1 rounded-full">{orders.length} Colis</span>
                      </div>
                      {orders.map(order => (
                          <div key={order.id} className="bg-white dark:bg-[#151F32] p-4 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
                              <div className="flex justify-between items-start">
                                  <div className="flex items-center gap-3">
                                      <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center">
                                          <Package size={20} className="text-slate-500" />
                                      </div>
                                      <div>
                                          <h4 className="font-bold text-sm">{order.id}</h4>
                                          <p className="text-[10px] text-slate-400">{order.pickupLocation} → {order.deliveryLocation}</p>
                                      </div>
                                  </div>
                                  <span className={`text-[10px] font-bold px-2 py-1 rounded-lg ${
                                    order.status === 'LOADED' ? 'bg-blue-50 text-blue-600' : 'bg-slate-100 text-slate-500'
                                  }`}>
                                      {order.status}
                                  </span>
                              </div>
                          </div>
                      ))}
                  </div>
              </div>
          )}

          {currentView === 'tracking' && (
              <div className="animate-fade-in space-y-6 pb-20">
                  <h2 className="text-xl font-bold text-slate-800 dark:text-white">Suivi Flotte</h2>
                  {trucks.map(truck => (
                      <div key={truck.id} className="bg-[#151F32] rounded-[2rem] p-5 shadow-xl relative overflow-hidden">
                          <div className="flex justify-between items-start mb-4">
                              <div className="flex items-center gap-3">
                                  <div className="w-12 h-12 rounded-xl bg-[#1c273e] border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                                      <Truck size={24} />
                                  </div>
                                  <div>
                                      <h4 className="text-lg font-bold text-white">{truck.name}</h4>
                                      <p className="text-xs text-slate-400">{truck.currentLocation}</p>
                                  </div>
                              </div>
                              <div className={`flex items-center gap-1 text-sm font-bold ${truck.batteryLevel < 30 ? 'text-red-500' : 'text-green-500'}`}>
                                  {truck.batteryLevel < 30 ? <BatteryWarning size={16} /> : <Battery size={16} />}
                                  {Math.round(truck.batteryLevel)}%
                              </div>
                          </div>
                          
                          <div className="w-full h-1.5 bg-slate-700 rounded-full overflow-hidden mb-2">
                              <div className="h-full bg-cyan-500" style={{ width: `${truck.progress}%` }}></div>
                          </div>
                          <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase">
                               <span>Progression Trip</span>
                               <span className="text-cyan-400">{truck.progress}%</span>
                          </div>
                      </div>
                  ))}
              </div>
          )}
      </div>

      {/* Bottom Nav */}
      <nav className="bg-white dark:bg-[#151F32] border-t border-slate-200 dark:border-slate-800 px-6 py-4 pb-8 flex justify-around sticky bottom-0 z-20">
          <button onClick={() => setCurrentView('loading')} className={`flex flex-col items-center gap-1 ${currentView === 'loading' ? 'text-blue-500' : 'text-slate-400'}`}>
              <ClipboardCheck size={24} /><span className="text-[10px] font-bold">Logistique</span>
          </button>
          <button onClick={() => setCurrentView('tracking')} className={`flex flex-col items-center gap-1 ${currentView === 'tracking' ? 'text-cyan-500' : 'text-slate-400'}`}>
              <Navigation size={24} /><span className="text-[10px] font-bold">Flotte</span>
          </button>
          <button onClick={() => setCurrentView('messages')} className={`flex flex-col items-center gap-1 ${currentView === 'messages' ? 'text-purple-500' : 'text-slate-400'}`}>
              <MessageSquare size={24} /><span className="text-[10px] font-bold">Messages</span>
          </button>
      </nav>

      {/* Truck Selector Modal */}
      {showTruckSelector && (
          <div className="absolute inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-end justify-center p-4">
              <div className="bg-white dark:bg-[#151F32] w-full max-w-sm rounded-t-3xl p-6 shadow-2xl animate-in slide-in-from-bottom-full">
                  <div className="flex justify-between items-center mb-6">
                      <h3 className="text-lg font-bold">Choisir Camion</h3>
                      <button onClick={() => setShowTruckSelector(false)}><X size={24} /></button>
                  </div>
                  <div className="space-y-3">
                      {trucks.map(t => (
                          <button 
                            key={t.id} 
                            onClick={() => { setSelectedTruckId(t.id); setShowTruckSelector(false); }}
                            className={`w-full p-4 rounded-2xl border flex items-center justify-between ${selectedTruckId === t.id ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-slate-100 dark:border-slate-800'}`}
                          >
                              <div className="flex items-center gap-3">
                                  <Truck size={20} />
                                  <div className="text-left"><p className="font-bold">{t.name}</p></div>
                              </div>
                              {selectedTruckId === t.id && <Check size={20} className="text-blue-500" />}
                          </button>
                      ))}
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default ManagerDashboard;
