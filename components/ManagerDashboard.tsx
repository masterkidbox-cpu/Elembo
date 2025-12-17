import React, { useState, useEffect, useRef } from 'react';
import { Power, ClipboardCheck, Truck, Scale, Snowflake, Box, CheckCircle, Circle, AlertCircle, FileCheck, ArrowRight, ScanLine, Search, X, Map, Navigation, Clock, MapPin, LocateFixed, ChevronDown, ChevronRight, Package, Check, UserCheck, ArrowDownCircle, Filter, Lock, Upload, MessageSquare, Trash2, Bell, Key, Plus, Send, Image as ImageIcon, ArrowLeft, User, Battery, BatteryWarning, Sun, Moon, Users, Ban, LogOut, Thermometer, Activity, ExternalLink } from 'lucide-react';

interface ManagerDashboardProps {
  onLogout: () => void;
  toggleTheme?: () => void;
  isDarkMode?: boolean;
}

// Type for a cargo item
interface CargoItem {
    id: string;
    customer: string;
    type: 'Viande' | 'Poisson' | 'Volaille';
    weight: number;
    status: 'PENDING' | 'LOADED' | 'UNLOADED' | 'DELIVERED';
    destination: string;
    temperature: 'Frais' | 'Congelé';
    assignedTruck?: string;
    depositCode?: string; // Code for validation at loading (client gives this)
    pickupCode?: string; // Generated when UNLOADED (client receives this)
}

// Chat Types
interface ChatMessage {
  id: string;
  sender: 'me' | 'other';
  text: string;
  image?: string;
  time: string;
  type?: 'text' | 'code' | 'alert';
}

interface Conversation {
  id: string;
  contactName: string;
  role: 'Client' | 'Driver';
  lastMessage: string;
  lastTime: string;
  unread: number;
  messages: ChatMessage[];
}

// User Mock for Manager
interface UserMock {
    id: string;
    name: string;
    email: string;
    role: 'CLIENT' | 'DRIVER';
    status: 'ACTIVE' | 'SUSPENDED';
}

const ManagerDashboard: React.FC<ManagerDashboardProps> = ({ onLogout, toggleTheme, isDarkMode }) => {
  const [currentView, setCurrentView] = useState<'loading' | 'tracking' | 'messages' | 'users'>('loading');
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'PENDING' | 'LOADED' | 'UNLOADED' | 'DELIVERED'>('ALL');
  const [filterByTruck, setFilterByTruck] = useState(false); // New State for Truck Filter
  
  // Messaging State
  const [conversations, setConversations] = useState<Conversation[]>([
    {
        id: 'c1',
        contactName: 'Boucherie Centrale',
        role: 'Client',
        lastMessage: 'Quand part le camion ?',
        lastTime: '10:30',
        unread: 1,
        messages: [
            { id: 'm1', sender: 'other', text: 'Bonjour, quand part le camion pour Matadi ?', time: '10:28' }
        ]
    },
    {
        id: 'c2',
        contactName: 'Jean Dupont (Chauffeur)',
        role: 'Driver',
        lastMessage: 'Je suis arrivé au dépôt.',
        lastTime: '08:15',
        unread: 0,
        messages: [
            { id: 'm2', sender: 'other', text: 'Je suis arrivé au dépôt.', time: '08:15' }
        ]
    }
  ]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [newMessageText, setNewMessageText] = useState('');
  const [showNewMessageModal, setShowNewMessageModal] = useState(false);
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const unreadMessagesCount = conversations.reduce((acc, c) => acc + c.unread, 0);

  // Available Trucks for Manager
  const trucksList = [
      { id: 'C-01', name: 'Camion C-01', driver: 'Jean Dupont', destination: 'Matadi' },
      { id: 'C-02', name: 'Camion C-02', driver: 'Marc K.', destination: 'Muanda' },
      { id: 'C-03', name: 'Camion C-03', driver: 'Paul L.', destination: 'Kinshasa' }
  ];
  const [selectedTruck, setSelectedTruck] = useState(trucksList[0]);
  const [showTruckSelector, setShowTruckSelector] = useState(false);

  // Users State for Manager (No delete permission)
  const [users, setUsers] = useState<UserMock[]>([
      { id: 'u1', name: 'Sophie Marceau', email: 'sophie@gmail.com', role: 'CLIENT', status: 'ACTIVE' },
      { id: 'u2', name: 'Jean D.', email: 'jean.d@elembo.com', role: 'DRIVER', status: 'ACTIVE' },
      { id: 'u3', name: 'Pierre K.', email: 'pierre@yahoo.fr', role: 'CLIENT', status: 'SUSPENDED' },
  ]);

  const handleSuspendUser = (id: string) => {
      setUsers(prev => prev.map(u => u.id === id ? { ...u, status: u.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE' } : u));
  };

  // Validation States
  const [scanCode, setScanCode] = useState('');
  
  // Deposit (Loading) Modal State
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [selectedDepositItem, setSelectedDepositItem] = useState<CargoItem | null>(null);
  const [depositInputCode, setDepositInputCode] = useState('');

  // Pickup (Delivery) Modal State
  const [showPickupModal, setShowPickupModal] = useState(false);
  const [selectedPickupItem, setSelectedPickupItem] = useState<CargoItem | null>(null);
  const [pickupInputCode, setPickupInputCode] = useState('');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [lowBatteryAlertShown, setLowBatteryAlertShown] = useState<string[]>([]); // Track which trucks we alerted for

  // Mock Manifest 
  const [manifest, setManifest] = useState<CargoItem[]>([
      { id: 'EL-8901', customer: 'Boucherie Centrale', type: 'Viande', weight: 150, status: 'LOADED', destination: 'Matadi', temperature: 'Frais', assignedTruck: 'C-01', depositCode: '1111' },
      { id: 'EL-8902', customer: 'Poissonnerie Jean', type: 'Poisson', weight: 500, status: 'UNLOADED', destination: 'Matadi', temperature: 'Congelé', assignedTruck: 'C-01', depositCode: '2222', pickupCode: '4589' },
      { id: 'EL-8903', customer: 'M. Mutombo', type: 'Volaille', weight: 50, status: 'PENDING', destination: 'Matadi', temperature: 'Congelé', depositCode: '7788' },
      { id: 'EL-8904', customer: 'Restaurant Kin', type: 'Viande', weight: 150, status: 'DELIVERED', destination: 'Matadi', temperature: 'Frais', assignedTruck: 'C-02', depositCode: '3333', pickupCode: '9921' },
      { id: 'EL-8905', customer: 'Supermarché Gombe', type: 'Viande', weight: 300, status: 'PENDING', destination: 'Matadi', temperature: 'Congelé', depositCode: '5566' },
  ]);

  // Fleet Tracking State (with Start Codes & Battery Level)
  const [fleet, setFleet] = useState([
    { id: 'C-01', driver: 'Jean Dupont', from: 'Kinshasa', to: 'Matadi', progress: 65, status: 'MOVING', eta: '2h 15m', startCode: '8899', batteryLevel: 32 },
    { id: 'C-02', driver: 'Marc K.', from: 'Matadi', to: 'Muanda', progress: 20, status: 'MOVING', eta: '4h 30m', startCode: '7744', batteryLevel: 85 },
    { id: 'C-03', driver: 'Paul L.', from: 'Kinshasa', to: 'Kikwit', progress: 0, status: 'IDLE', eta: '-', startCode: '1234', batteryLevel: 90 },
  ]);

  // Simulate Fleet Movement & Battery Drain
  useEffect(() => {
    if (currentView !== 'tracking') return;
    const interval = setInterval(() => {
        setFleet(prev => prev.map(t => {
            let updates = {};
            if (t.status === 'MOVING') {
                // Loop progress 0 -> 100
                const newProgress = t.progress >= 100 ? 0 : t.progress + 0.4;
                // Drain Battery Sim
                const newBattery = Math.max(0, t.batteryLevel - 0.2); // Slowly drain

                updates = { ...t, progress: newProgress, batteryLevel: newBattery };
            } else {
                updates = t;
            }
            return updates as typeof t;
        }));
    }, 100); 
    
    return () => clearInterval(interval);
  }, [currentView]);

  // Check for Low Battery Alert
  useEffect(() => {
      fleet.forEach(truck => {
          if (truck.batteryLevel < 30 && !lowBatteryAlertShown.includes(truck.id)) {
              // Trigger Alert
              setSuccessMsg(null); // Clear previous
              setErrorMsg(`ALERTE: Batterie du chauffeur ${truck.driver} (${truck.id}) faible (<30%) !`);
              
              // Add to notified list
              setLowBatteryAlertShown(prev => [...prev, truck.id]);
          }
      });
  }, [fleet, lowBatteryAlertShown]);


  // Scroll to bottom of chat
  useEffect(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConversationId, conversations]);

  // --- MESSAGING HANDLERS ---

  const handleSendMessage = () => {
    if ((!newMessageText.trim() && !attachedImage) || !activeConversationId) return;

    const newMsg: ChatMessage = {
        id: Date.now().toString(),
        sender: 'me',
        text: newMessageText,
        image: attachedImage || undefined,
        time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
    };

    setConversations(prev => prev.map(c => {
        if (c.id === activeConversationId) {
            return {
                ...c,
                messages: [...c.messages, newMsg],
                lastMessage: attachedImage ? '📷 Image' : newMessageText,
                lastTime: 'À l\'instant'
            };
        }
        return c;
    }));

    setNewMessageText('');
    setAttachedImage(null);
  };

  const startNewConversation = (clientName: string) => {
      const existing = conversations.find(c => c.contactName === clientName);
      if (existing) {
          setActiveConversationId(existing.id);
      } else {
          const newId = Date.now().toString();
          const newConv: Conversation = {
              id: newId,
              contactName: clientName,
              role: 'Client',
              lastMessage: 'Nouvelle conversation',
              lastTime: 'Maintenant',
              unread: 0,
              messages: []
          };
          setConversations(prev => [newConv, ...prev]);
          setActiveConversationId(newId);
      }
      setShowNewMessageModal(false);
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
          const url = URL.createObjectURL(e.target.files[0]);
          setAttachedImage(url);
      }
  };

  const deleteConversation = (id: string, e: React.MouseEvent) => {
      e.stopPropagation();
      setConversations(prev => prev.filter(c => c.id !== id));
      if(activeConversationId === id) setActiveConversationId(null);
  };

  // --- LOGISTIC HANDLERS ---

  // Function to advance the status of a parcel
  const advanceStatus = (item: CargoItem) => {
      // Logic for PENDING -> LOADED (Requires Deposit Code)
      if (item.status === 'PENDING') {
          setSelectedDepositItem(item);
          setDepositInputCode('');
          setShowDepositModal(true);
      } 
      // Logic for LOADED -> UNLOADED (Generates New Unique Pickup Code)
      else if (item.status === 'LOADED') {
          // Generate a random 4 digit code different from deposit code
          let newCode = Math.floor(1000 + Math.random() * 9000).toString();
          while (newCode === item.depositCode) {
              newCode = Math.floor(1000 + Math.random() * 9000).toString();
          }

          updateItemStatus(item.id, 'UNLOADED', { pickupCode: newCode });
          
          // --- AUTOMATICALLY SEND MESSAGE TO CLIENT ---
          setConversations(prev => {
              const existingConvIndex = prev.findIndex(c => c.contactName === item.customer);
              const newMessage: ChatMessage = {
                  id: Date.now().toString(),
                  sender: 'me',
                  text: `Votre colis ${item.id} est prêt à être récupéré. Code de retrait : ${newCode}`,
                  time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
                  type: 'code'
              };

              if (existingConvIndex >= 0) {
                  // Update existing conversation
                  const updatedConv = {
                      ...prev[existingConvIndex],
                      lastMessage: `Code envoyé : ${newCode}`,
                      lastTime: 'À l\'instant',
                      unread: 0,
                      messages: [...prev[existingConvIndex].messages, newMessage]
                  };
                  const newConvs = [...prev];
                  newConvs[existingConvIndex] = updatedConv;
                  return newConvs;
              } else {
                  // Create new conversation
                  return [{
                      id: Date.now().toString(),
                      contactName: item.customer,
                      role: 'Client',
                      lastMessage: `Code envoyé : ${newCode}`,
                      lastTime: 'À l\'instant',
                      unread: 0,
                      messages: [newMessage]
                  }, ...prev];
              }
          });
          
          // Show success feedback
          setSuccessMsg(`Déchargé. Code de retrait envoyé à ${item.customer}.`);
          
          setTimeout(() => setSuccessMsg(null), 4000);
      } 
      // Logic for UNLOADED -> DELIVERED (Requires Pickup Code Validation)
      else if (item.status === 'UNLOADED') {
          setSelectedPickupItem(item);
          setPickupInputCode('');
          setShowPickupModal(true);
      }
  };

  const updateItemStatus = (id: string, status: CargoItem['status'], extra?: Partial<CargoItem>) => {
      setManifest(prev => prev.map(item => item.id === id ? { ...item, status, ...extra } : item));
  };

  // Validate the code provided by client at LOADING step
  const validateDepositCode = (e: React.FormEvent) => {
      e.preventDefault();
      if (!selectedDepositItem) return;

      if (depositInputCode === selectedDepositItem.depositCode) {
          updateItemStatus(selectedDepositItem.id, 'LOADED', { assignedTruck: selectedTruck.id });
          setShowDepositModal(false);
          setSuccessMsg(`Code validé ! Colis ${selectedDepositItem.id} chargé dans ${selectedTruck.name}.`);
          setTimeout(() => setSuccessMsg(null), 3000);
      } else {
          setErrorMsg("Code de dépôt incorrect.");
          setTimeout(() => setErrorMsg(null), 3000);
      }
  };

  // Validate the code provided by client at PICKUP step
  const validatePickupCode = (e: React.FormEvent) => {
      e.preventDefault();
      if (!selectedPickupItem) return;

      if (pickupInputCode === selectedPickupItem.pickupCode) {
          updateItemStatus(selectedPickupItem.id, 'DELIVERED');
          setShowPickupModal(false);
          setSuccessMsg(`Code validé ! Colis ${selectedPickupItem.id} marqué comme Livré.`);
          setTimeout(() => setSuccessMsg(null), 3000);
      } else {
          setErrorMsg("Code de retrait incorrect.");
          setTimeout(() => setErrorMsg(null), 3000);
      }
  };

  const handleScanSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      setErrorMsg(null);
      setSuccessMsg(null);

      const code = scanCode.toUpperCase().trim();
      const item = manifest.find(i => i.id === code);

      if (!item) {
          setErrorMsg("Code introuvable dans le manifeste.");
          return;
      }

      if (item.status === 'DELIVERED') {
          setErrorMsg("Ce colis a déjà été livré.");
          return;
      }
      
      // If UNLOADED, open Pickup Modal
      if (item.status === 'UNLOADED') {
           setSelectedPickupItem(item);
           setPickupInputCode('');
           setShowPickupModal(true);
           setScanCode('');
           return;
      }

      // If PENDING, open Deposit Modal
      if (item.status === 'PENDING') {
           setSelectedDepositItem(item);
           setDepositInputCode('');
           setShowDepositModal(true);
           setScanCode('');
           return;
      }

      // Automatically advance status for LOADED->UNLOADED
      advanceStatus(item);
      setScanCode('');
  };

  const selectTruck = (truck: typeof trucksList[0]) => {
      setSelectedTruck(truck);
      setShowTruckSelector(false);
  };

  const getStatusBadge = (status: CargoItem['status']) => {
      switch (status) {
          case 'LOADED':
              return 'bg-blue-50 text-blue-600 border-blue-100 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800';
          case 'UNLOADED':
              return 'bg-orange-50 text-orange-600 border-orange-100 dark:bg-orange-900/20 dark:text-orange-400 dark:border-orange-800';
          case 'DELIVERED':
              return 'bg-green-50 text-green-600 border-green-100 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800';
          default: // PENDING
              return 'bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-800 dark:border-slate-700';
      }
  };

  const getStatusText = (status: CargoItem['status']) => {
      switch (status) {
          case 'LOADED': return 'Chargé';
          case 'UNLOADED': return 'À Collecter';
          case 'DELIVERED': return 'Livré';
          default: return 'À Charger';
      }
  };

  const filteredManifest = manifest.filter(item => {
      // 1. Status Filter
      const matchesStatus = filterStatus === 'ALL' || item.status === filterStatus;
      
      // 2. Truck Filter
      if (filterByTruck) {
          // If filtering by truck, item must be assigned to this truck.
          // Pending items usually don't have a truck assigned yet unless pre-assigned.
          return matchesStatus && item.assignedTruck === selectedTruck.id;
      }

      return matchesStatus;
  });

  // --- GOOGLE MAPS HELPER ---
  const openInGoogleMaps = (truck: any) => {
    // Generate query based on mock location strings
    let query = `${truck.from} to ${truck.to}`;
    if (truck.progress < 20) query = truck.from;
    else if (truck.progress > 80) query = truck.to;
    else query = 'Route Nationale 1, DR Congo';

    window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`, '_blank');
  };

  return (
    <div className="flex flex-col h-full w-full bg-[#f9f9fb] dark:bg-[#0B1120] transition-colors duration-300 relative">
      
      {/* Header */}
      <div className="bg-white dark:bg-[#151F32] px-6 pt-12 pb-4 flex justify-between items-center shadow-sm z-20">
        <div>
           <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-0.5">Manager</div>
           <h1 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
             {currentView === 'loading' ? 'Gestion Flux' : currentView === 'tracking' ? 'Flotte GPS' : currentView === 'users' ? 'Utilisateurs' : 'Messagerie'}
           </h1>
        </div>
        <div className="flex gap-2">
            {toggleTheme && (
                <button 
                    onClick={toggleTheme}
                    className="p-2 bg-slate-100 dark:bg-slate-800 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-all duration-300 group active:scale-95"
                >
                    {isDarkMode ? (
                        <Sun size={20} className="text-yellow-500 group-hover:rotate-180 transition-transform duration-500" />
                    ) : (
                        <Moon size={20} className="text-slate-600 group-hover:-rotate-12 transition-transform duration-300" />
                    )}
                </button>
            )}
            <button onClick={onLogout} className="p-2.5 bg-slate-100 dark:bg-slate-800 rounded-full hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-500 transition-colors">
                <Power size={20} className="text-slate-600 dark:text-slate-400" />
            </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar p-6 relative">
          
          {currentView === 'loading' && (
              <div className="animate-fade-in pb-20">
                
                {/* Quick Action: Locate Truck */}
                <div className="mb-4 flex justify-end">
                    <button 
                        onClick={() => setCurrentView('tracking')}
                        className="flex items-center gap-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 px-4 py-2 rounded-xl text-xs font-bold hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors"
                    >
                        <MapPin size={16} /> Localiser Camion
                    </button>
                </div>

                {/* Truck Selector Button */}
                <div className="mb-6">
                    <button 
                        onClick={() => setShowTruckSelector(true)}
                        className="w-full bg-white dark:bg-[#151F32] p-4 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 flex items-center justify-between active:scale-[0.98] transition-all"
                    >
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/20 rounded-2xl flex items-center justify-center text-blue-600 dark:text-blue-400">
                                <Truck size={20} />
                            </div>
                            <div className="text-left">
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Camion Actif</span>
                                <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
                                    {selectedTruck.name}
                                    <ChevronDown size={16} className="text-slate-400" />
                                </h3>
                            </div>
                        </div>
                    </button>
                </div>

                {/* Validation Input */}
                <div className="mb-6 relative">
                    <form onSubmit={handleScanSubmit} className="relative group">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                             <ScanLine className="text-slate-400 group-focus-within:text-purple-600 transition-colors" size={20} />
                        </div>
                        <input 
                            type="text" 
                            value={scanCode}
                            onChange={(e) => setScanCode(e.target.value)}
                            placeholder="Scanner Code Colis (EL-...)"
                            className="w-full pl-12 pr-4 py-4 bg-white dark:bg-[#151F32] rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 focus:border-purple-500 outline-none text-lg font-bold text-slate-800 dark:text-white placeholder-slate-300 dark:placeholder-slate-700 transition-all uppercase"
                        />
                        <button 
                            type="submit"
                            disabled={!scanCode}
                            className="absolute right-2 top-2 bottom-2 bg-purple-600 text-white w-12 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/30 disabled:opacity-50 disabled:shadow-none transition-all active:scale-90"
                        >
                            <ArrowRight size={20} />
                        </button>
                    </form>
                    
                    {/* Feedback Messages */}
                    {errorMsg && (
                        <div className="mt-3 mx-2 p-3 bg-red-50 dark:bg-red-900/20 rounded-xl text-red-500 text-xs font-bold flex items-center gap-2 animate-in slide-in-from-top-2">
                            <AlertCircle size={14} /> {errorMsg}
                        </div>
                    )}
                    {successMsg && (
                        <div className="mt-3 mx-2 p-3 bg-green-50 dark:bg-green-900/20 rounded-xl text-green-600 dark:text-green-400 text-xs font-bold flex items-center gap-2 animate-in slide-in-from-top-2">
                            <CheckCircle size={14} /> {successMsg}
                        </div>
                    )}
                </div>

                {/* Filter Tabs */}
                <div className="flex gap-2 mb-6 overflow-x-auto no-scrollbar pb-2">
                    {[
                        { label: 'Tous', val: 'ALL' },
                        { label: 'À Charger', val: 'PENDING' },
                        { label: 'En Transit', val: 'LOADED' },
                        { label: 'À Collecter', val: 'UNLOADED' },
                        { label: 'Livrés', val: 'DELIVERED' }
                    ].map((f) => (
                        <button
                            key={f.val}
                            onClick={() => setFilterStatus(f.val as any)}
                            className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                                filterStatus === f.val
                                ? 'bg-slate-800 dark:bg-white text-white dark:text-slate-900 shadow-md'
                                : 'bg-white dark:bg-[#151F32] text-slate-500 border border-slate-100 dark:border-slate-800'
                            }`}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>

                {/* Manifest Header */}
                <div className="flex justify-between items-center mb-4 px-2">
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white">Liste Colis</h3>
                    <div className="flex items-center gap-2">
                        {/* Truck Filter Toggle */}
                        <button
                            onClick={() => setFilterByTruck(!filterByTruck)}
                            className={`text-[10px] font-bold px-2 py-1.5 rounded-lg border transition-all flex items-center gap-1.5 ${
                                filterByTruck 
                                ? 'bg-blue-600 text-white border-blue-600 shadow-sm' 
                                : 'bg-white dark:bg-[#151F32] text-slate-500 border-slate-200 dark:border-slate-800'
                            }`}
                        >
                            <Filter size={10} />
                            {filterByTruck ? selectedTruck.id : 'Filtrer par camion'}
                        </button>
                        
                        <div className="text-[10px] text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-lg font-bold">
                            {filteredManifest.length} colis
                        </div>
                    </div>
                </div>

                {/* Manifest List */}
                <div className="space-y-3">
                    {filteredManifest.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12 text-slate-400">
                             <Package size={48} className="mb-2 opacity-20" />
                             <p className="text-sm">Aucun colis trouvé.</p>
                        </div>
                    ) : (
                        filteredManifest.map((item) => (
                            <div 
                                key={item.id} 
                                className="bg-white dark:bg-[#151F32] p-4 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm relative overflow-hidden group hover:shadow-md transition-all"
                            >
                                <div className="flex justify-between items-start mb-2">
                                    <div className="flex items-center gap-2">
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${item.temperature === 'Congelé' ? 'bg-cyan-50 text-cyan-500 dark:bg-cyan-900/20' : 'bg-orange-50 text-orange-500 dark:bg-orange-900/20'}`}>
                                            {item.temperature === 'Congelé' ? <Snowflake size={14} /> : <Thermometer size={14} />}
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-sm text-slate-800 dark:text-white">{item.id}</h4>
                                            <p className="text-[10px] text-slate-400">{item.customer}</p>
                                        </div>
                                    </div>
                                    <span className={`text-[9px] font-bold px-2 py-1 rounded-lg uppercase border ${getStatusBadge(item.status)}`}>
                                        {getStatusText(item.status)}
                                    </span>
                                </div>
                                
                                <div className="flex items-center justify-between text-xs text-slate-500 pl-10">
                                    <div className="flex gap-3">
                                        <span className="flex items-center gap-1"><Box size={10} /> {item.type}</span>
                                        <span className="flex items-center gap-1"><Scale size={10} /> {item.weight}kg</span>
                                    </div>
                                    
                                    {/* Action Button */}
                                    {item.status !== 'DELIVERED' && (
                                        <button 
                                            onClick={() => advanceStatus(item)}
                                            className="flex items-center gap-1 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-3 py-1.5 rounded-lg font-bold text-[10px] shadow active:scale-95 transition-transform"
                                        >
                                            {item.status === 'PENDING' ? 'Charger' : item.status === 'LOADED' ? 'Décharger' : 'Livrer'} <ChevronRight size={10} />
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
              </div>
          )}

          {currentView === 'tracking' && (
              <div className="animate-fade-in pb-20">
                  <div className="flex justify-between items-center mb-6">
                      <h2 className="text-xl font-bold text-slate-800 dark:text-white">Flotte GPS</h2>
                      <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-bold animate-pulse">Live</span>
                  </div>

                  <div className="space-y-6">
                      {fleet.map(truck => (
                          <div key={truck.id} className="bg-[#151F32] rounded-[2rem] p-1 shadow-lg shadow-black/20 relative overflow-hidden group">
                              {/* Card Header Content */}
                              <div className="p-5 pb-4 relative z-10 bg-gradient-to-b from-[#151F32] to-[#151F32]/90">
                                  <div className="flex justify-between items-start mb-4">
                                      <div className="flex items-center gap-3">
                                          <div className="w-12 h-12 rounded-xl bg-[#1c273e] border border-cyan-500/20 flex items-center justify-center text-cyan-400 relative">
                                              <Truck size={24} strokeWidth={2} />
                                              {/* Status Dot */}
                                              <div className={`absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-[#1c273e] ${truck.status === 'MOVING' ? 'bg-green-500 animate-pulse' : 'bg-orange-500'}`}></div>
                                          </div>
                                          <div>
                                              <h4 className="text-lg font-bold text-white tracking-wide">{truck.id}</h4>
                                              <div className="flex items-center gap-2 mt-1">
                                                  <span className="text-[10px] font-mono text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded uppercase">{truck.driver}</span>
                                              </div>
                                          </div>
                                      </div>
                                      <div className="text-right">
                                           <div className={`flex items-center justify-end gap-1 text-xs font-bold mb-1 ${truck.batteryLevel < 30 ? 'text-red-500' : 'text-green-500'}`}>
                                              {truck.batteryLevel < 30 ? <BatteryWarning size={14} /> : <Battery size={14} />}
                                              {Math.round(truck.batteryLevel)}%
                                          </div>
                                          <span className="text-[10px] font-mono text-slate-500">Code: {truck.startCode}</span>
                                      </div>
                                  </div>

                                  {/* Visual Map Area */}
                                  <div className="w-full h-40 bg-[#1e293b] rounded-2xl mb-4 relative overflow-hidden border border-slate-700/50 shadow-inner">
                                      
                                      {/* 1. Background Environment */}
                                      <div className="absolute inset-0">
                                           <div className="absolute inset-0 bg-gradient-to-b from-[#0f172a] to-[#1e293b]"></div>
                                           <div className="absolute inset-0 opacity-20 bg-[radial-gradient(white_1px,transparent_1px)] [background-size:20px_20px]"></div>
                                           <div className="absolute bottom-10 left-0 right-0 h-12 opacity-30">
                                               <svg viewBox="0 0 400 40" preserveAspectRatio="none" className="w-full h-full fill-slate-500">
                                                   <path d="M0,40 L0,20 Q50,0 100,20 T200,20 T300,10 T400,30 L400,40 Z" />
                                               </svg>
                                           </div>
                                      </div>

                                      {/* 2. Road */}
                                      <div className="absolute bottom-0 left-0 right-0 h-10 bg-[#334155] flex items-center overflow-hidden">
                                           <div className="w-full h-full flex items-center justify-around opacity-50">
                                                {[...Array(5)].map((_, i) => (
                                                    <div key={i} className="w-8 h-1 bg-slate-400/30 rounded-full"></div>
                                                ))}
                                           </div>
                                      </div>

                                      {/* 3. Progress Line (HUD) */}
                                      <div className="absolute top-8 left-10 right-10 h-0.5 bg-slate-600/50 rounded-full">
                                          <div 
                                              className="h-full bg-cyan-500 shadow-[0_0_8px_#06b6d4] transition-all duration-300" 
                                              style={{ width: `${truck.progress}%` }}
                                          ></div>
                                          <div className="absolute top-1/2 -translate-y-1/2 -left-1 w-2 h-2 bg-slate-400 rounded-full"></div>
                                          <div className="absolute top-1/2 -translate-y-1/2 -right-1 w-2 h-2 bg-slate-600 rounded-full border border-slate-500"></div>
                                      </div>

                                      {/* Labels */}
                                      <div className="absolute top-4 left-8 text-[10px] font-bold text-slate-400 uppercase tracking-wider">{truck.from}</div>
                                      <div className="absolute top-4 right-8 text-[10px] font-bold text-slate-500 uppercase tracking-wider">{truck.to}</div>

                                      {/* 4. The Truck */}
                                      <div 
                                          className="absolute bottom-3 transition-all duration-300 ease-linear z-10"
                                          style={{ left: `calc(${truck.progress}% - 24px)` }}
                                      >
                                           <div className="relative">
                                                <div className="relative z-10">
                                                    {/* Box */}
                                                    <div className="w-12 h-7 bg-gradient-to-br from-cyan-500 to-cyan-700 rounded-sm shadow-lg border border-cyan-400/30 flex items-center justify-center">
                                                        <div className="flex gap-0.5">
                                                            <div className="w-0.5 h-4 bg-cyan-900/20"></div>
                                                            <div className="w-0.5 h-4 bg-cyan-900/20"></div>
                                                        </div>
                                                        <div className="absolute top-0.5 right-1 w-1.5 h-1.5 bg-white/30 rounded-full"></div>
                                                    </div>
                                                    {/* Cabin */}
                                                    <div className="absolute bottom-0 -right-3 w-4 h-5 bg-cyan-800 rounded-r-md border-r border-cyan-600">
                                                        <div className="absolute top-1 right-0.5 w-2.5 h-2 bg-cyan-300 rounded-sm opacity-80"></div>
                                                    </div>
                                                    {/* Wheels */}
                                                    <div className="absolute -bottom-1.5 left-2 w-3 h-3 bg-slate-900 rounded-full border border-slate-600 flex items-center justify-center">
                                                        <div className="w-1 h-1 bg-slate-500 rounded-full"></div>
                                                    </div>
                                                    <div className="absolute -bottom-1.5 right-0 w-3 h-3 bg-slate-900 rounded-full border border-slate-600 flex items-center justify-center">
                                                        <div className="w-1 h-1 bg-slate-500 rounded-full"></div>
                                                    </div>
                                                </div>
                                                
                                                {/* Light */}
                                                <div className="absolute top-3 left-full w-16 h-8 bg-yellow-400/10 blur-md transform -skew-y-3 rounded-full pointer-events-none"></div>

                                                {/* Temp Bubble */}
                                                <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur text-slate-900 text-[9px] font-bold px-2 py-0.5 rounded-md shadow-lg whitespace-nowrap transform -translate-y-1 transition-transform">
                                                    <span className="flex items-center gap-1">
                                                       <Thermometer size={8} className="text-blue-500" /> -18°C
                                                    </span>
                                                </div>
                                           </div>
                                      </div>
                                      
                                      {/* Status Badge */}
                                      <div className="absolute bottom-1 left-2 bg-slate-900/50 backdrop-blur-sm px-2 py-0.5 rounded text-[9px] text-slate-300 border border-slate-700/50">
                                           <span className="text-white font-semibold">
                                              {truck.progress < 10 ? `Départ ${truck.from}` : 
                                               truck.progress < 50 ? 'En Transit (RN1)' :
                                               truck.progress < 90 ? `Approche ${truck.to}` :
                                               `Arrivée ${truck.to}`}
                                           </span>
                                      </div>
                                  </div>

                                  {/* Footer Info */}
                                  <div className="flex items-center justify-between px-2">
                                      <div className="flex flex-col gap-0.5">
                                          <span className="text-xs text-white font-bold flex items-center gap-1"><Clock size={12} className="text-cyan-500"/> ETA</span>
                                          <span className="text-[10px] text-slate-400 pl-4">{truck.eta}</span>
                                      </div>
                                      <div className="flex items-center gap-2">
                                          <button 
                                              onClick={() => openInGoogleMaps(truck)}
                                              className="flex items-center gap-1 text-[10px] font-bold text-blue-400 bg-blue-950/30 px-3 py-1.5 rounded-lg border border-blue-900/50 hover:bg-blue-900/50 transition-colors"
                                          >
                                              <ExternalLink size={12} /> Google Maps
                                          </button>
                                          {truck.status === 'MOVING' && (
                                              <div className="flex items-center gap-1 text-[10px] text-green-400 bg-green-950/30 px-2 py-1 rounded border border-green-900/50">
                                                  <Activity size={10} /> En Mouvement
                                              </div>
                                          )}
                                      </div>
                                  </div>
                              </div>
                          </div>
                      ))}
                  </div>
              </div>
          )}

          {currentView === 'users' && (
              <div className="animate-fade-in pb-20">
                  <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-6">Utilisateurs</h2>
                  <div className="space-y-3">
                      {users.map(user => (
                          <div key={user.id} className="bg-white dark:bg-[#151F32] p-4 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${user.role === 'DRIVER' ? 'bg-blue-100 text-blue-600' : 'bg-orange-100 text-orange-600'}`}>
                                      {user.role === 'DRIVER' ? <Truck size={18} /> : <User size={18} />}
                                  </div>
                                  <div>
                                      <h4 className="font-bold text-sm text-slate-800 dark:text-white">{user.name}</h4>
                                      <p className="text-xs text-slate-500">{user.email}</p>
                                  </div>
                              </div>
                              <div className="flex items-center gap-2">
                                  <div className={`px-2 py-1 rounded text-[10px] font-bold ${user.status === 'ACTIVE' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                                      {user.status}
                                  </div>
                                  <button 
                                      onClick={() => handleSuspendUser(user.id)}
                                      className={`p-2 rounded-full transition-colors ${user.status === 'ACTIVE' ? 'bg-orange-50 text-orange-400' : 'bg-green-50 text-green-400'}`}
                                  >
                                      {user.status === 'ACTIVE' ? <Ban size={18} /> : <Check size={18} />}
                                  </button>
                              </div>
                          </div>
                      ))}
                  </div>
              </div>
          )}

          {currentView === 'messages' && (
              // MESSAGES VIEW
              <div className="animate-fade-in pb-20 h-full flex flex-col relative">
                  {activeConversationId ? (
                      // CHAT DETAIL
                      <div className="flex flex-col h-full">
                           {/* Chat Header */}
                          <div className="flex items-center gap-3 mb-4 bg-white dark:bg-[#151F32] p-3 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm sticky top-0 z-10">
                              <button onClick={() => setActiveConversationId(null)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full">
                                  <ArrowLeft size={20} className="text-slate-600 dark:text-slate-300" />
                              </button>
                              <div className="flex-1">
                                  <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                                      {conversations.find(c => c.id === activeConversationId)?.contactName}
                                  </h3>
                                  <span className="text-xs text-slate-500">{conversations.find(c => c.id === activeConversationId)?.role}</span>
                              </div>
                          </div>

                          {/* Messages List */}
                          <div className="flex-1 overflow-y-auto space-y-4 px-2 pb-4">
                              {conversations.find(c => c.id === activeConversationId)?.messages.map(msg => (
                                  <div key={msg.id} className={`flex flex-col ${msg.sender === 'me' ? 'items-end' : 'items-start'}`}>
                                      <div className={`max-w-[80%] p-3 rounded-2xl relative ${
                                          msg.sender === 'me' 
                                          ? 'bg-blue-600 text-white rounded-br-none' 
                                          : 'bg-white dark:bg-[#1c273e] text-slate-800 dark:text-slate-200 border border-slate-100 dark:border-slate-800 rounded-bl-none shadow-sm'
                                      }`}>
                                          {msg.image && (
                                              <img src={msg.image} alt="Attached" className="w-full h-auto rounded-lg mb-2 border border-black/10" />
                                          )}
                                          {msg.type === 'code' ? (
                                              <div className="flex flex-col gap-1">
                                                  <p className="text-sm opacity-90">{msg.text.split(':')[0]}:</p>
                                                  <span className="text-xl font-mono font-black tracking-widest bg-white/20 p-1 rounded w-fit">{msg.text.split(':')[1]?.trim()}</span>
                                              </div>
                                          ) : (
                                              <p className="text-sm leading-relaxed">{msg.text}</p>
                                          )}
                                      </div>
                                      <span className="text-[10px] text-slate-400 mt-1 px-1">{msg.time}</span>
                                  </div>
                              ))}
                              <div ref={messagesEndRef} />
                          </div>

                          {/* Chat Input */}
                          <div className="mt-auto bg-white dark:bg-[#151F32] p-3 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-end gap-2 shadow-lg">
                              <input 
                                  type="file" 
                                  ref={fileInputRef} 
                                  className="hidden" 
                                  accept="image/*"
                                  onChange={handleImageSelect}
                              />
                              <button 
                                  onClick={() => fileInputRef.current?.click()}
                                  className={`p-3 rounded-xl transition-colors ${attachedImage ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600' : 'bg-slate-50 dark:bg-slate-900 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`}
                              >
                                  {attachedImage ? <CheckCircle size={20} /> : <ImageIcon size={20} />}
                              </button>

                              <div className="flex-1 bg-slate-50 dark:bg-slate-900 rounded-xl flex items-center px-3 py-2">
                                  <input 
                                      type="text" 
                                      value={newMessageText}
                                      onChange={(e) => setNewMessageText(e.target.value)}
                                      placeholder="Écrivez votre message..."
                                      className="bg-transparent w-full outline-none text-sm text-slate-800 dark:text-white max-h-24"
                                      onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                                  />
                              </div>

                              <button 
                                  onClick={handleSendMessage}
                                  disabled={!newMessageText.trim() && !attachedImage}
                                  className="p-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                              >
                                  <Send size={20} />
                              </button>
                          </div>
                      </div>
                  ) : (
                      // CONVERSATION LIST
                      <div className="flex flex-col h-full">
                          <div className="flex justify-between items-center mb-6">
                              <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Messagerie</h2>
                              <button 
                                  onClick={() => setShowNewMessageModal(true)}
                                  className="p-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-full hover:bg-blue-100 transition-colors"
                              >
                                  <Plus size={24} />
                              </button>
                          </div>

                          <div className="space-y-4">
                              {conversations.map(conv => (
                                  <div 
                                      key={conv.id} 
                                      onClick={() => {
                                          setConversations(prev => prev.map(c => c.id === conv.id ? { ...c, unread: 0 } : c));
                                          setActiveConversationId(conv.id);
                                      }}
                                      className={`bg-white dark:bg-[#151F32] p-5 rounded-2xl border transition-all cursor-pointer relative group active:scale-98 ${
                                          conv.unread > 0
                                          ? 'border-blue-200 dark:border-blue-800 shadow-md bg-blue-50/20 dark:bg-blue-900/10'
                                          : 'border-slate-100 dark:border-slate-800'
                                      }`}
                                  >
                                      {conv.unread > 0 && (
                                          <div className="absolute top-5 right-5 w-2.5 h-2.5 bg-blue-500 rounded-full"></div>
                                      )}
                                      <div className="flex justify-between items-start mb-2 pr-4">
                                          <div className="flex items-center gap-3">
                                              <div className={`w-12 h-12 rounded-full flex items-center justify-center bg-slate-100 dark:bg-slate-800 text-slate-500`}>
                                                  <User size={20} />
                                              </div>
                                              <div>
                                                  <h3 className={`font-bold text-base text-slate-800 dark:text-white`}>{conv.contactName}</h3>
                                                  <span className="text-xs text-slate-400 font-medium">{conv.role}</span>
                                              </div>
                                          </div>
                                          <span className="text-[10px] text-slate-400 font-medium">{conv.lastTime}</span>
                                      </div>
                                      
                                      <p className={`text-sm pl-[60px] truncate ${conv.unread > 0 ? 'text-slate-800 dark:text-white font-medium' : 'text-slate-500 dark:text-slate-400'}`}>
                                          {conv.lastMessage}
                                      </p>

                                      <button 
                                          onClick={(e) => deleteConversation(conv.id, e)}
                                          className="absolute top-2 right-2 p-2 opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500 transition-all"
                                      >
                                          <Trash2 size={14} />
                                      </button>
                                  </div>
                              ))}
                          </div>
                      </div>
                  )}
              </div>
          )}
      </div>

      {/* Truck Selector Modal */}
      {showTruckSelector && (
          <div className="absolute inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
              <div className="bg-white dark:bg-[#151F32] w-full max-w-sm rounded-3xl p-6 shadow-2xl animate-in slide-in-from-bottom-10 border border-slate-100 dark:border-slate-700">
                  <div className="flex justify-between items-center mb-6">
                      <h3 className="text-lg font-bold text-slate-800 dark:text-white">Changer de Camion</h3>
                      <button onClick={() => setShowTruckSelector(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                          <X size={20} className="text-slate-500" />
                      </button>
                  </div>
                  <div className="space-y-3">
                      {trucksList.map(truck => (
                          <button 
                            key={truck.id}
                            onClick={() => selectTruck(truck)}
                            className={`w-full p-4 rounded-2xl flex items-center justify-between border transition-all ${selectedTruck.id === truck.id ? 'bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800' : 'bg-slate-50 border-transparent dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                          >
                              <div className="flex items-center gap-3">
                                  <Truck size={20} className={selectedTruck.id === truck.id ? 'text-blue-600' : 'text-slate-400'} />
                                  <div className="text-left">
                                      <h4 className={`font-bold text-sm ${selectedTruck.id === truck.id ? 'text-blue-700 dark:text-blue-400' : 'text-slate-800 dark:text-white'}`}>{truck.name}</h4>
                                      <p className="text-[10px] text-slate-500">{truck.driver} • {truck.destination}</p>
                                  </div>
                              </div>
                              {selectedTruck.id === truck.id && <CheckCircle size={18} className="text-blue-600" />}
                          </button>
                      ))}
                  </div>
              </div>
          </div>
      )}

      {/* Deposit (Loading) Validation Modal */}
      {showDepositModal && selectedDepositItem && (
          <div className="absolute inset-0 z-50 bg-slate-900/60 backdrop-blur-md flex items-end justify-center">
               <div className="bg-white dark:bg-[#151F32] w-full rounded-t-[2.5rem] p-8 pb-12 shadow-2xl animate-in slide-in-from-bottom-full duration-300 border-t border-white/20">
                    <div className="w-12 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full mx-auto mb-8"></div>
                    <div className="text-center mb-8">
                        <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-500/20">
                            <Upload size={32} />
                        </div>
                        <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">Chargement Colis</h3>
                        <p className="text-slate-500 dark:text-slate-400 text-sm">
                            Entrez le code fourni par le client pour <strong className="text-slate-800 dark:text-white">{selectedDepositItem.id}</strong>.
                        </p>
                    </div>
                    <form onSubmit={validateDepositCode} className="space-y-6">
                        <input 
                            autoFocus
                            type="text" 
                            value={depositInputCode}
                            onChange={(e) => setDepositInputCode(e.target.value.replace(/[^0-9]/g, '').slice(0, 4))}
                            placeholder="0 0 0 0"
                            className="w-full text-center text-4xl tracking-[1.5rem] font-black py-6 rounded-2xl bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 outline-none focus:border-blue-500 text-slate-800 dark:text-white transition-all placeholder-slate-300"
                        />
                        <div className="flex gap-3 pt-2">
                            <button type="button" onClick={() => setShowDepositModal(false)} className="flex-1 py-4 rounded-2xl font-bold text-slate-500">Annuler</button>
                            <button type="submit" disabled={depositInputCode.length !== 4} className="flex-[2] bg-blue-600 text-white font-bold py-4 rounded-2xl shadow-xl shadow-blue-600/30">Valider</button>
                        </div>
                    </form>
               </div>
          </div>
      )}

      {/* Pickup (Delivery) Validation Modal */}
      {showPickupModal && selectedPickupItem && (
          <div className="absolute inset-0 z-50 bg-slate-900/60 backdrop-blur-md flex items-end justify-center">
               <div className="bg-white dark:bg-[#151F32] w-full rounded-t-[2.5rem] p-8 pb-12 shadow-2xl animate-in slide-in-from-bottom-full duration-300 border-t border-white/20">
                    <div className="w-12 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full mx-auto mb-8"></div>
                    <div className="text-center mb-8">
                        <div className="w-16 h-16 bg-orange-50 dark:bg-orange-900/20 text-orange-600 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-orange-500/20">
                            <ArrowDownCircle size={32} />
                        </div>
                        <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">Remise au Client</h3>
                        <p className="text-slate-500 dark:text-slate-400 text-sm">
                            Entrez le code de retrait présenté par le destinataire pour <strong className="text-slate-800 dark:text-white">{selectedPickupItem.id}</strong>.
                        </p>
                    </div>
                    <form onSubmit={validatePickupCode} className="space-y-6">
                        <input 
                            autoFocus
                            type="text" 
                            value={pickupInputCode}
                            onChange={(e) => setPickupInputCode(e.target.value.replace(/[^0-9]/g, '').slice(0, 4))}
                            placeholder="0 0 0 0"
                            className="w-full text-center text-4xl tracking-[1.5rem] font-black py-6 rounded-2xl bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 outline-none focus:border-orange-500 text-slate-800 dark:text-white transition-all placeholder-slate-300"
                        />
                        <div className="flex gap-3 pt-2">
                            <button type="button" onClick={() => setShowPickupModal(false)} className="flex-1 py-4 rounded-2xl font-bold text-slate-500">Annuler</button>
                            <button type="submit" disabled={pickupInputCode.length !== 4} className="flex-[2] bg-orange-600 text-white font-bold py-4 rounded-2xl shadow-xl shadow-orange-600/30">Valider Livraison</button>
                        </div>
                    </form>
               </div>
          </div>
      )}

      {/* New Message Modal - Select ANY Client */}
      {showNewMessageModal && (
          <div className="absolute inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
              <div className="bg-white dark:bg-[#151F32] w-full max-w-sm rounded-3xl p-6 shadow-2xl animate-in slide-in-from-bottom-10 border border-slate-100 dark:border-slate-700 max-h-[80vh] flex flex-col">
                  <div className="flex justify-between items-center mb-6">
                      <h3 className="text-lg font-bold text-slate-800 dark:text-white">Nouveau Message</h3>
                      <button onClick={() => setShowNewMessageModal(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                          <X size={20} className="text-slate-500" />
                      </button>
                  </div>
                  <p className="text-sm text-slate-500 mb-4">Sélectionner un destinataire</p>
                  
                  <div className="space-y-3 overflow-y-auto no-scrollbar">
                      {users.filter(u => u.role === 'CLIENT').map(user => (
                          <button 
                            key={user.id}
                            onClick={() => startNewConversation(user.name)}
                            className="w-full p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl flex items-center gap-4 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors border border-transparent hover:border-blue-200 dark:hover:border-blue-800"
                          >
                              <div className="w-10 h-10 rounded-full flex items-center justify-center bg-orange-100 text-orange-600">
                                  <User size={18} />
                              </div>
                              <div className="text-left">
                                  <h4 className="font-bold text-slate-800 dark:text-white text-sm">{user.name}</h4>
                                  <p className="text-[10px] text-slate-500 font-medium">{user.role}</p>
                              </div>
                          </button>
                      ))}
                  </div>
              </div>
          </div>
      )}

      {/* Bottom Navigation */}
      <div className="bg-white dark:bg-[#151F32] border-t border-slate-200 dark:border-slate-800 px-6 py-4 pb-8 flex justify-around sticky bottom-0 z-20">
          <button 
              onClick={() => setCurrentView('loading')}
              className={`flex flex-col items-center gap-1.5 transition-colors ${currentView === 'loading' ? 'text-blue-500' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-400'}`}
          >
              <ClipboardCheck size={24} strokeWidth={currentView === 'loading' ? 2.5 : 2} />
              <span className={`text-[10px] ${currentView === 'loading' ? 'font-bold' : 'font-medium'}`}>Logistique</span>
          </button>
          
          <button 
              onClick={() => setCurrentView('tracking')}
              className={`flex flex-col items-center gap-1.5 transition-colors ${currentView === 'tracking' ? 'text-cyan-500' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-400'}`}
          >
              <Navigation size={24} strokeWidth={currentView === 'tracking' ? 2.5 : 2} />
              <span className={`text-[10px] ${currentView === 'tracking' ? 'font-bold' : 'font-medium'}`}>Flotte</span>
          </button>

          <button 
              onClick={() => setCurrentView('messages')}
              className={`flex flex-col items-center gap-1.5 transition-colors relative ${currentView === 'messages' ? 'text-purple-500' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-400'}`}
          >
              <div className="relative">
                  <MessageSquare size={24} strokeWidth={currentView === 'messages' ? 2.5 : 2} />
                  {unreadMessagesCount > 0 && (
                      <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white dark:border-[#151F32]"></div>
                  )}
              </div>
              <span className={`text-[10px] ${currentView === 'messages' ? 'font-bold' : 'font-medium'}`}>Messages</span>
          </button>

          <button 
              onClick={() => setCurrentView('users')}
              className={`flex flex-col items-center gap-1.5 transition-colors ${currentView === 'users' ? 'text-orange-500' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-400'}`}
          >
              <Users size={24} strokeWidth={currentView === 'users' ? 2.5 : 2} />
              <span className={`text-[10px] ${currentView === 'users' ? 'font-bold' : 'font-medium'}`}>Utilisateurs</span>
          </button>
      </div>
    </div>
  );
};

export default ManagerDashboard;