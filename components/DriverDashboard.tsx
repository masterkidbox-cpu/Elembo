import React, { useState, useEffect } from 'react';
import { Power, Navigation, Package, CheckCircle, Clock, Menu, AlertTriangle, Truck, Snowflake, Thermometer, Box, Scale, Wifi, WifiOff, MapPin, ChevronRight, LocateFixed, Key, Lock, X, Battery, BatteryCharging, BatteryWarning, Sun, Moon, Map } from 'lucide-react';

interface DriverDashboardProps {
  onLogout: () => void;
  toggleTheme?: () => void;
  isDarkMode?: boolean;
}

// Order assigned to a trip
interface CargoItem {
    id: string;
    customer: string;
    type: 'Viande' | 'Poisson' | 'Volaille';
    weight: number;
    status: 'LOADED' | 'IN_TRANSIT' | 'DELIVERED';
    temperature: 'Frais' | 'Congelé';
}

// The Course/Trip object assigned by Admin/Manager
interface AssignedTrip {
    id: string;
    departure: string;
    destination: string;
    distance: string;
    status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
    cargo: CargoItem[];
    progress: number; // 0 to 100%
    startCode: string; // The code the driver needs to enter
}

const DriverDashboard: React.FC<DriverDashboardProps> = ({ onLogout, toggleTheme, isDarkMode }) => {
  const [isOnline, setIsOnline] = useState(true);
  const [activeTripId, setActiveTripId] = useState<string | null>(null);
  
  // Start Trip Modal State
  const [showStartModal, setShowStartModal] = useState(false);
  const [tripToStart, setTripToStart] = useState<AssignedTrip | null>(null);
  const [inputStartCode, setInputStartCode] = useState('');
  const [startError, setStartError] = useState<string | null>(null);

  // Geolocation & Device State
  const [currentLocation, setCurrentLocation] = useState<string>('Garage Central');
  const [batteryLevel, setBatteryLevel] = useState<number>(92); 

  // Mock Data: Trips assigned by Admin/Manager
  const [trips, setTrips] = useState<AssignedTrip[]>([
      { 
          id: 'TRIP-101', 
          departure: 'Kinshasa', 
          destination: 'Matadi', 
          distance: '350 km',
          status: 'PENDING',
          progress: 0,
          startCode: '8899', 
          cargo: [
              { id: 'EL-8901', customer: 'Boucherie Centrale', type: 'Viande', weight: 150, status: 'LOADED', temperature: 'Frais' },
              { id: 'EL-8902', customer: 'Poissonnerie Jean', type: 'Poisson', weight: 500, status: 'LOADED', temperature: 'Congelé' }
          ]
      },
      { 
          id: 'TRIP-102', 
          departure: 'Matadi', 
          destination: 'Muanda', 
          distance: '210 km',
          status: 'PENDING',
          progress: 0,
          startCode: '7744',
          cargo: [
            { id: 'EL-8905', customer: 'Hôtel La Plage', type: 'Volaille', weight: 200, status: 'LOADED', temperature: 'Congelé' }
          ]
      }
  ]);

  // Simulate Battery Drain
  useEffect(() => {
    let batteryInterval: any;
    if (activeTripId) {
        batteryInterval = setInterval(() => {
            setBatteryLevel(prev => Math.max(0, prev - 1));
        }, 5000); 
    }
    return () => clearInterval(batteryInterval);
  }, [activeTripId]);

  // Simulate Geolocation Movement
  useEffect(() => {
    let interval: any;

    if (activeTripId && isOnline) {
        interval = setInterval(() => {
            setTrips(currentTrips => currentTrips.map(trip => {
                if (trip.id === activeTripId) {
                    const newProgress = Math.min(trip.progress + 1, 100);
                    
                    if (newProgress < 10) setCurrentLocation(trip.departure);
                    else if (newProgress < 50) setCurrentLocation('En route (RN1)');
                    else if (newProgress < 90) setCurrentLocation(`Proche de ${trip.destination}`);
                    else setCurrentLocation(trip.destination);

                    return { ...trip, progress: newProgress };
                }
                return trip;
            }));
        }, 1000); 
    } else {
        setCurrentLocation(isOnline ? 'Stationnement' : 'Hors Ligne');
    }

    return () => clearInterval(interval);
  }, [activeTripId, isOnline]);

  const handleStartClick = (trip: AssignedTrip) => {
      if (!isOnline) return;
      setTripToStart(trip);
      setInputStartCode('');
      setStartError(null);
      setShowStartModal(true);
  };

  const confirmStartTrip = (e: React.FormEvent) => {
      e.preventDefault();
      if (!tripToStart) return;

      if (inputStartCode === tripToStart.startCode) {
          setActiveTripId(tripToStart.id);
          setTrips(prev => prev.map(t => {
              if (t.id === tripToStart.id) {
                  return { 
                      ...t, 
                      status: 'IN_PROGRESS',
                      cargo: t.cargo.map(c => ({ ...c, status: 'IN_TRANSIT' }))
                  };
              }
              return t;
          }));
          setShowStartModal(false);
          setTripToStart(null);
      } else {
          setStartError("Code incorrect.");
      }
  };

  const completeTrip = (tripId: string) => {
      setActiveTripId(null);
      setTrips(prev => prev.map(t => t.id === tripId ? { ...t, status: 'COMPLETED', progress: 100 } : t));
      setCurrentLocation('Arrivé à destination');
  };

  const activeTrip = trips.find(t => t.id === activeTripId);
  const nextTrips = trips.filter(t => t.id !== activeTripId && t.status !== 'COMPLETED');

  return (
    <div className="flex flex-col h-full w-full bg-slate-50 dark:bg-[#0B1120] transition-colors duration-500 relative font-sans">
      
      {/* 1. Header (Glassmorphism) */}
      <header className="px-6 pt-12 pb-4 flex justify-between items-center sticky top-0 z-30 bg-white/80 dark:bg-[#0B1120]/80 backdrop-blur-xl border-b border-slate-100 dark:border-slate-800/50">
        <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center border border-slate-200 dark:border-slate-700">
                <Truck size={20} className="text-slate-700 dark:text-slate-300" />
            </div>
            <div>
                <h1 className="text-sm font-bold text-slate-800 dark:text-white">Camion C-01</h1>
                <div className="flex items-center gap-1.5">
                    <div className={`w-2 h-2 rounded-full ${isOnline ? 'bg-green-500 animate-pulse' : 'bg-slate-400'}`}></div>
                    <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">{isOnline ? 'En ligne' : 'Hors ligne'}</span>
                </div>
            </div>
        </div>
        <div className="flex gap-2">
            {toggleTheme && (
                <button onClick={toggleTheme} className="p-2.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
                </button>
            )}
            <button onClick={onLogout} className="p-2.5 rounded-full bg-red-50 dark:bg-red-900/20 text-red-500">
                <Power size={18} />
            </button>
        </div>
      </header>

      {/* 2. Status Bar */}
      {isOnline && (
          <div className="px-6 py-2 bg-white dark:bg-[#151F32] border-b border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                  <LocateFixed size={14} className="text-blue-500" />
                  <span className="font-medium truncate max-w-[150px]">{currentLocation}</span>
              </div>
              <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5">
                       <Wifi size={14} className="text-green-500" />
                       <span className="font-bold text-slate-800 dark:text-white">4G</span>
                  </div>
                  <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full border ${batteryLevel < 30 ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-600 dark:text-red-400' : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'}`}>
                      {batteryLevel < 30 ? <BatteryWarning size={12} /> : <Battery size={12} />}
                      <span className="font-bold">{batteryLevel}%</span>
                  </div>
              </div>
          </div>
      )}

      {/* 3. Main Content Area */}
      <div className="flex-1 overflow-y-auto no-scrollbar p-6 relative">
          
          {/* OFFLINE STATE */}
          {!isOnline && (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center z-10 animate-in fade-in zoom-in-95">
                  <div className="w-24 h-24 bg-slate-200 dark:bg-slate-800 rounded-full flex items-center justify-center mb-6">
                      <WifiOff size={40} className="text-slate-400" />
                  </div>
                  <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">Vous êtes hors ligne</h2>
                  <p className="text-slate-500 dark:text-slate-400 mb-8 max-w-[200px]">Passez en ligne pour recevoir vos nouvelles missions.</p>
                  <button 
                    onClick={() => setIsOnline(true)} 
                    className="w-full max-w-xs bg-slate-900 dark:bg-white text-white dark:text-slate-900 py-4 rounded-2xl font-bold text-lg shadow-xl shadow-slate-900/20 active:scale-95 transition-all"
                  >
                      Passer En Ligne
                  </button>
              </div>
          )}

          {/* ONLINE STATE */}
          <div className={`space-y-6 transition-all duration-500 ${!isOnline ? 'blur-sm opacity-50 pointer-events-none' : ''}`}>
              
              {/* Active Trip Card (Hero) */}
              {activeTrip ? (
                  <div className="relative overflow-hidden rounded-[2.5rem] bg-slate-900 dark:bg-blue-600 text-white shadow-2xl shadow-blue-900/20">
                      {/* Map Background Pattern */}
                      <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white/20 via-transparent to-transparent"></div>
                      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                      
                      <div className="relative p-6 z-10">
                          <div className="flex justify-between items-start mb-6">
                              <div>
                                  <span className="inline-block px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/10 text-[10px] font-bold uppercase tracking-wider mb-2">
                                      En cours
                                  </span>
                                  <h2 className="text-2xl font-bold">{activeTrip.destination}</h2>
                                  <p className="text-blue-100 text-sm">Via Nationale 1</p>
                              </div>
                              <div className="text-right">
                                  <div className="text-3xl font-black">{activeTrip.distance}</div>
                                  <div className="text-xs text-blue-200">Distance Totale</div>
                              </div>
                          </div>

                          {/* Progress Circle & Truck */}
                          <div className="mb-6">
                              <div className="h-3 w-full bg-white/10 rounded-full overflow-hidden backdrop-blur-sm">
                                  <div 
                                    className="h-full bg-gradient-to-r from-blue-400 to-cyan-300 transition-all duration-1000 ease-linear"
                                    style={{ width: `${activeTrip.progress}%` }}
                                  ></div>
                              </div>
                              <div className="flex justify-between mt-2 text-xs font-medium text-blue-200">
                                  <span>{activeTrip.departure}</span>
                                  <span>{100 - activeTrip.progress}% Restant</span>
                              </div>
                          </div>

                          {/* Cargo Info */}
                          <div className="grid grid-cols-2 gap-3 mb-6">
                              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/5">
                                  <div className="text-blue-200 text-xs mb-1">Cargaison</div>
                                  <div className="font-bold flex items-center gap-2">
                                      <Box size={16} /> {activeTrip.cargo.length} Colis
                                  </div>
                              </div>
                              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/5">
                                  <div className="text-blue-200 text-xs mb-1">Poids Total</div>
                                  <div className="font-bold flex items-center gap-2">
                                      <Scale size={16} /> {activeTrip.cargo.reduce((a,b) => a + b.weight, 0)} kg
                                  </div>
                              </div>
                          </div>

                          <button 
                              onClick={() => completeTrip(activeTrip.id)}
                              className="w-full bg-white text-slate-900 font-bold py-4 rounded-2xl shadow-lg active:scale-95 transition-transform flex items-center justify-center gap-2"
                          >
                              <CheckCircle size={20} className="text-green-600" />
                              Confirmer l'Arrivée
                          </button>
                      </div>
                  </div>
              ) : (
                  // Empty State for Active Trip
                  <div className="bg-gradient-to-br from-blue-500 to-blue-600 dark:from-slate-800 dark:to-slate-900 rounded-[2.5rem] p-8 text-center text-white shadow-xl">
                      <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-md">
                          <Navigation size={32} />
                      </div>
                      <h2 className="text-xl font-bold mb-2">Prêt à partir ?</h2>
                      <p className="text-blue-100 dark:text-slate-400 text-sm mb-0">Sélectionnez une course ci-dessous pour démarrer.</p>
                  </div>
              )}

              {/* Upcoming Trips List */}
              <div>
                  <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4 px-2">Prochaines Courses</h3>
                  <div className="space-y-4">
                      {nextTrips.length === 0 ? (
                          <div className="text-center py-8 text-slate-400">
                              <p>Aucune course assignée.</p>
                          </div>
                      ) : (
                          nextTrips.map((trip) => (
                              <div key={trip.id} className="group bg-white dark:bg-[#151F32] p-5 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-md transition-all">
                                  <div className="flex justify-between items-center mb-4">
                                      <div className="flex items-center gap-3">
                                          <div className="w-12 h-12 rounded-2xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 group-hover:bg-blue-50 dark:group-hover:bg-blue-900/20 group-hover:text-blue-600 transition-colors">
                                              <Map size={24} />
                                          </div>
                                          <div>
                                              <h4 className="font-bold text-slate-800 dark:text-white text-lg">{trip.destination}</h4>
                                              <div className="flex items-center gap-1 text-xs text-slate-500">
                                                  <MapPin size={10} /> De: {trip.departure}
                                              </div>
                                          </div>
                                      </div>
                                      <div className="text-right">
                                          <span className="block font-black text-slate-800 dark:text-white">{trip.distance}</span>
                                          <span className="text-[10px] px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded text-slate-500">EN ATTENTE</span>
                                      </div>
                                  </div>

                                  <div className="flex items-center gap-2 mb-4">
                                      {trip.cargo.slice(0, 3).map((item, idx) => (
                                          <div key={idx} className="bg-slate-50 dark:bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-100 dark:border-slate-800 flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
                                              <Package size={12} className={item.temperature === 'Congelé' ? 'text-cyan-500' : 'text-orange-500'} />
                                              {item.type}
                                          </div>
                                      ))}
                                      {trip.cargo.length > 3 && (
                                          <div className="text-xs text-slate-400">+{trip.cargo.length - 3}</div>
                                      )}
                                  </div>

                                  <button 
                                      onClick={() => handleStartClick(trip)}
                                      className="w-full py-3.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-sm shadow-lg flex items-center justify-center gap-2 active:scale-95 transition-all"
                                  >
                                      <Key size={16} /> Démarrer
                                  </button>
                              </div>
                          ))
                      )}
                  </div>
              </div>
          </div>
      </div>

      {/* Start Trip Modal (Bottom Sheet Style) */}
      {showStartModal && tripToStart && (
          <div className="absolute inset-0 z-50 bg-slate-900/60 backdrop-blur-md flex items-end justify-center">
               <div className="bg-white dark:bg-[#151F32] w-full rounded-t-[2.5rem] p-8 pb-12 shadow-2xl animate-in slide-in-from-bottom-full duration-300 border-t border-white/20">
                    <div className="w-12 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full mx-auto mb-8"></div>
                    
                    <div className="text-center mb-8">
                        <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-500/20">
                            <Lock size={32} />
                        </div>
                        <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">Déverrouillage</h3>
                        <p className="text-slate-500 dark:text-slate-400 text-sm">
                            Entrez le code de démarrage pour la course vers <strong className="text-slate-800 dark:text-white">{tripToStart.destination}</strong>.
                        </p>
                    </div>

                    <form onSubmit={confirmStartTrip} className="space-y-6">
                        <div className="relative">
                            <input 
                                autoFocus
                                type="text" 
                                value={inputStartCode}
                                onChange={(e) => setInputStartCode(e.target.value.replace(/[^0-9]/g, '').slice(0, 4))}
                                placeholder="0 0 0 0"
                                className="w-full text-center text-4xl tracking-[1.5rem] font-black py-6 rounded-2xl bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 outline-none focus:border-blue-500 focus:bg-white dark:focus:bg-slate-800 text-slate-800 dark:text-white transition-all placeholder-slate-300"
                            />
                        </div>

                        {startError && (
                            <div className="p-3 bg-red-50 dark:bg-red-900/20 text-red-500 rounded-xl text-center text-sm font-bold flex items-center justify-center gap-2 animate-pulse">
                                <AlertTriangle size={16} /> {startError}
                            </div>
                        )}

                        <div className="flex gap-3 pt-2">
                            <button 
                                type="button"
                                onClick={() => setShowStartModal(false)}
                                className="flex-1 py-4 rounded-2xl font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            >
                                Annuler
                            </button>
                            <button 
                                type="submit"
                                disabled={inputStartCode.length !== 4}
                                className="flex-[2] bg-blue-600 disabled:bg-slate-300 disabled:dark:bg-slate-800 disabled:cursor-not-allowed text-white font-bold py-4 rounded-2xl shadow-xl shadow-blue-600/30 transition-all active:scale-95"
                            >
                                Valider
                            </button>
                        </div>
                    </form>
               </div>
          </div>
      )}

    </div>
  );
};

export default DriverDashboard;