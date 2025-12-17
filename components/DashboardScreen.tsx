import React, { useState, useEffect, useRef } from 'react';
import { Package, MapPin, Bell, User, Truck, Clock, Navigation, CheckCircle, XCircle, ChevronRight, Search, Filter, Calculator, DollarSign, CreditCard, Wallet, Banknote, X, Scale, Phone, FileText, ArrowRight, ArrowLeft, Snowflake, Thermometer, Calendar, Info, LocateFixed, MessageSquare, Lock, Copy, Send, Image as ImageIcon, Paperclip, Plus, Sun, Moon } from 'lucide-react';
import { DeliveryStatus } from '../types';

interface DashboardScreenProps {
  onProfileClick: () => void;
  toggleTheme: () => void;
  isDarkMode: boolean;
}

// Extended Type for History
interface HistoryItem {
    id: string;
    date: string;
    status: DeliveryStatus | 'CANCELLED';
    from: string;
    to: string;
    price: string;
    desc: string;
    // New Fields
    departureTime: string;
    arrivalTime: string;
    duration: string;
    paymentMethod: string;
}

// Notification Interface
interface Notification {
    id: string;
    title: string;
    message: string;
    time: string;
    read: boolean;
    icon: React.ElementType;
    color: string;
}

// Chat Types
interface ChatMessage {
  id: string;
  sender: 'me' | 'other';
  text: string;
  image?: string;
  time: string;
  type?: 'text' | 'code';
}

interface Conversation {
  id: string;
  contactName: string;
  role: 'Manager' | 'Admin';
  lastMessage: string;
  lastTime: string;
  unread: number;
  messages: ChatMessage[];
}

// Mock Data for History (Updated with details)
const initialHistory: HistoryItem[] = [
  { 
      id: 'EL-8801', 
      date: 'Hier, 14:30', 
      status: DeliveryStatus.COMPLETED, 
      from: 'Kinshasa', 
      to: 'Matadi', 
      price: '175.00$', 
      desc: '50kg Poisson (Congelé)',
      departureTime: '14:30',
      arrivalTime: '20:45',
      duration: '6h 15m',
      paymentMethod: 'M-Pesa'
  },
  { 
      id: 'EL-8750', 
      date: '15 Nov, 09:15', 
      status: DeliveryStatus.COMPLETED, 
      from: 'Matadi', 
      to: 'Muanda', 
      price: '30.00$', 
      desc: '20kg Viande (Frais)',
      departureTime: '09:15',
      arrivalTime: '11:45',
      duration: '2h 30m',
      paymentMethod: 'Orange Money'
  },
  { 
      id: 'EL-8620', 
      date: '12 Nov, 16:45', 
      status: 'CANCELLED', 
      from: 'Kinshasa', 
      to: 'Muanda', 
      price: '450.00$', 
      desc: '100kg Volaille',
      departureTime: '16:45',
      arrivalTime: '-',
      duration: '-',
      paymentMethod: 'Carte Bancaire'
  },
  { 
      id: 'EL-8500', 
      date: '10 Nov, 11:20', 
      status: DeliveryStatus.COMPLETED, 
      from: 'Matadi', 
      to: 'Kinshasa', 
      price: '105.00$', 
      desc: '30kg Poisson',
      departureTime: '11:20',
      arrivalTime: '17:50',
      duration: '6h 30m',
      paymentMethod: 'Cash'
  },
];

const CITIES = ['Kinshasa', 'Matadi', 'Muanda'];

const DashboardScreen: React.FC<DashboardScreenProps> = ({ onProfileClick, toggleTheme, isDarkMode }) => {
  const [activeTab, setActiveTab] = useState<'home' | 'history' | 'messages'>('home');
  const [showCalculator, setShowCalculator] = useState(false);
  const [deliveryHistory, setDeliveryHistory] = useState<HistoryItem[]>(initialHistory);
  const [selectedOrder, setSelectedOrder] = useState<HistoryItem | null>(null);
  
  // Search State
  const [searchQuery, setSearchQuery] = useState('');
  // Date Filter State
  const [filterDate, setFilterDate] = useState('');

  // Notification State
  const [notifications, setNotifications] = useState<Notification[]>([
      { id: '0', title: 'Bienvenue', message: 'Bienvenue sur Elembo Livraison !', time: 'Hier', read: true, icon: Info, color: 'text-blue-500' }
  ]);
  const [showNotifPanel, setShowNotifPanel] = useState(false);
  const [toast, setToast] = useState<Notification | null>(null);
  const unreadCount = notifications.filter(n => !n.read).length;

  // Messaging State
  const [conversations, setConversations] = useState<Conversation[]>([
    {
        id: 'c1',
        contactName: 'Manager Matadi',
        role: 'Manager',
        lastMessage: 'Votre colis est arrivé au dépôt.',
        lastTime: '10:30',
        unread: 1,
        messages: [
            { id: 'm1', sender: 'other', text: 'Bonjour, le colis EL-8901 est arrivé.', time: '10:28' },
            { id: 'm2', sender: 'other', text: 'Code de Retrait: 4490', time: '10:30', type: 'code' }
        ]
    },
    {
        id: 'c2',
        contactName: 'Service Client',
        role: 'Admin',
        lastMessage: 'Nous avons vérifié votre compte.',
        lastTime: 'Hier',
        unread: 0,
        messages: [
            { id: 'm3', sender: 'me', text: 'Bonjour, mon compte est-il validé ?', time: 'Hier 14:00' },
            { id: 'm4', sender: 'other', text: 'Oui, tout est en ordre.', time: 'Hier 14:15' }
        ]
    }
  ]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [newMessageText, setNewMessageText] = useState('');
  const [showNewMessageModal, setShowNewMessageModal] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const unreadMsgCount = conversations.reduce((acc, conv) => acc + conv.unread, 0);

  // Live Tracking Simulation State
  const [driverProgress, setDriverProgress] = useState(30);

  // Calculator State
  const [calcFrom, setCalcFrom] = useState('Kinshasa');
  const [calcTo, setCalcTo] = useState('Matadi');
  const [weight, setWeight] = useState<number>(1);
  const [calculatedPrice, setCalculatedPrice] = useState<number | null>(null);

  // Send Workflow State
  const [showSendModal, setShowSendModal] = useState(false);
  const [sendStep, setSendStep] = useState(1);
  const [sendData, setSendData] = useState({
    recipientName: '',
    recipientPhone: '',
    fromCity: 'Kinshasa',
    toCity: 'Matadi',
    address: '',
    weight: 10.0,
    description: '',
    productType: 'Viande', // Viande, Poisson, Volaille
    conservation: 'Congelé', // Congelé, Frais
    paymentMethod: 'mobile'
  });
  const [orderSuccess, setOrderSuccess] = useState<string | null>(null);

  // --- Push Notification & Live Tracking Simulation ---
  useEffect(() => {
    // 1. Simulate "Driver Nearby" after 4 seconds
    const timer1 = setTimeout(() => {
        const notif: Notification = {
            id: Date.now().toString(),
            title: 'Chauffeur à proximité',
            message: 'Votre commande EL-8923-KIN est à moins de 2km de l\'arrivée.',
            time: 'À l\'instant',
            read: false,
            icon: MapPin,
            color: 'text-orange-500'
        };
        pushNotification(notif);
    }, 4000);

    // 2. Simulate "Delivery Completed" after 12 seconds
    const timer2 = setTimeout(() => {
        const notif: Notification = {
            id: (Date.now() + 1).toString(),
            title: 'Livraison Effectuée',
            message: 'Le colis EL-8923-KIN a été livré avec succès à Matadi.',
            time: 'À l\'instant',
            read: false,
            icon: CheckCircle,
            color: 'text-green-500'
        };
        pushNotification(notif);
    }, 12000);

    // Live Progress Bar Animation
    const progressInterval = setInterval(() => {
        setDriverProgress(prev => {
            if (prev >= 100) return 100;
            return prev + 0.5; // Slower for smoother animation
        });
    }, 100);

    return () => {
        clearTimeout(timer1);
        clearTimeout(timer2);
        clearInterval(progressInterval);
    };
  }, []);

  // Scroll to bottom of chat
  useEffect(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConversationId, conversations]);

  const pushNotification = (n: Notification) => {
      setNotifications(prev => [n, ...prev]);
      setToast(n);
      // Auto-dismiss toast after 5s
      setTimeout(() => {
          setToast(current => current?.id === n.id ? null : current);
      }, 5000);
  };

  const markAllAsRead = () => {
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const deleteNotification = (id: string, e: React.MouseEvent) => {
      e.stopPropagation();
      setNotifications(prev => prev.filter(n => n.id !== id));
  };

  // Messaging Logic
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

    // Mock Reply
    setTimeout(() => {
        setConversations(prev => prev.map(c => {
            if (c.id === activeConversationId) {
                return {
                    ...c,
                    messages: [...c.messages, {
                        id: (Date.now()+1).toString(),
                        sender: 'other',
                        text: 'Message reçu. Nous traitons votre demande.',
                        time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
                    }],
                    lastMessage: 'Message reçu. Nous traitons votre demande.',
                    lastTime: 'À l\'instant'
                };
            }
            return c;
        }));
    }, 2000);
  };

  const startNewConversation = (role: 'Manager' | 'Admin') => {
      const name = role === 'Admin' ? 'Service Client (Admin)' : 'Manager Dépôt';
      // Check if exists
      const existing = conversations.find(c => c.role === role);
      if (existing) {
          setActiveConversationId(existing.id);
      } else {
          const newId = Date.now().toString();
          const newConv: Conversation = {
              id: newId,
              contactName: name,
              role: role,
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

  // -------------------------------------

  const getRatePerKg = (from: string, to: string) => {
    if (from === to) return 0;
    
    // Sort to handle A-B and B-A same price
    const route = [from, to].sort().join('-');
    
    // Kinshasa, Matadi, Muanda
    // Kinshasa-Matadi = 3.5$
    // Matadi-Muanda = 1.5$
    // Kinshasa-Muanda = 4.5$

    if (route.includes('Kinshasa') && route.includes('Matadi')) return 3.5;
    if (route.includes('Matadi') && route.includes('Muanda')) return 1.5;
    if (route.includes('Kinshasa') && route.includes('Muanda')) return 4.5;
    
    return 0;
  };

  const getEstimatedDuration = (from: string, to: string) => {
     const route = [from, to].sort().join('-');
     if (route.includes('Kinshasa') && route.includes('Matadi')) return '6h 00m';
     if (route.includes('Matadi') && route.includes('Muanda')) return '2h 30m';
     if (route.includes('Kinshasa') && route.includes('Muanda')) return '8h 30m';
     return '0h';
  };

  // Effect for Calculator
  useEffect(() => {
    const rate = getRatePerKg(calcFrom, calcTo);
    setCalculatedPrice(rate * weight);
  }, [calcFrom, calcTo, weight]);

  // Effect for Send Modal Pricing
  const sendPrice = getRatePerKg(sendData.fromCity, sendData.toCity) * sendData.weight;

  const handleSendDataChange = (field: string, value: any) => {
      setSendData(prev => ({ ...prev, [field]: value }));
  };

  const handleSendSubmit = () => {
      // Create new order
      const newId = `EL-${Math.floor(Math.random() * 9000) + 1000}`;
      const now = new Date();
      const arrival = new Date(now.getTime() + 6 * 60 * 60 * 1000); // Mock +6h

      const newOrder: HistoryItem = {
          id: newId,
          date: 'Auj, ' + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          status: DeliveryStatus.IN_PROGRESS,
          from: sendData.fromCity,
          to: sendData.toCity,
          price: `${sendPrice.toFixed(2)}$`,
          desc: `${sendData.weight}kg ${sendData.productType} (${sendData.conservation})`,
          departureTime: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          arrivalTime: arrival.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          duration: getEstimatedDuration(sendData.fromCity, sendData.toCity),
          paymentMethod: sendData.paymentMethod === 'mobile' ? 'Mobile Money' : 'Autre'
      };
      
      setDeliveryHistory(prev => [newOrder, ...prev]);
      setOrderSuccess(newId);
  };

  const resetSendModal = () => {
      setShowSendModal(false);
      setSendStep(1);
      setOrderSuccess(null);
      setSendData({
        recipientName: '',
        recipientPhone: '',
        fromCity: 'Kinshasa',
        toCity: 'Matadi',
        address: '',
        weight: 10.0,
        description: '',
        productType: 'Viande',
        conservation: 'Congelé',
        paymentMethod: 'mobile'
      });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case DeliveryStatus.COMPLETED: return 'text-green-600 bg-green-50 dark:bg-green-900/20 border-green-100 dark:border-green-900/30';
      case 'CANCELLED': return 'text-red-600 bg-red-50 dark:bg-red-900/20 border-red-100 dark:border-red-900/30';
      case DeliveryStatus.IN_PROGRESS: return 'text-cyan-600 bg-cyan-50 dark:bg-cyan-900/20 border-cyan-100 dark:border-cyan-900/30';
      default: return 'text-slate-600 bg-slate-50 dark:bg-slate-800';
    }
  };

  const getStatusIcon = (status: string) => {
      if (status === 'CANCELLED') return <XCircle size={14} />;
      if (status === DeliveryStatus.COMPLETED) return <CheckCircle size={14} />;
      return <Clock size={14} />;
  };

  const renderHome = () => (
    <div className="space-y-8 animate-fade-in">
       
        {/* Quick Actions (Expédition Fret) - SWAPPED to Top */}
        <div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4">Expédition Fret</h3>
            <div className="grid grid-cols-3 gap-3">
                <button 
                    onClick={() => setShowSendModal(true)}
                    className="bg-white dark:bg-[#151F32] p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center gap-2 hover:bg-slate-50 dark:hover:bg-[#1c273e] transition-colors group"
                >
                    <div className="w-10 h-10 rounded-full bg-orange-50 dark:bg-orange-900/20 text-orange-500 flex items-center justify-center mb-1 group-hover:scale-110 transition-transform">
                        <Package size={20} />
                    </div>
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Envoyer Colis</span>
                </button>
                <button className="bg-white dark:bg-[#151F32] p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center gap-2 hover:bg-slate-50 dark:hover:bg-[#1c273e] transition-colors group">
                    <div className="w-10 h-10 rounded-full bg-cyan-50 dark:bg-cyan-900/20 text-cyan-500 flex items-center justify-center mb-1 group-hover:scale-110 transition-transform">
                        <Thermometer size={20} />
                    </div>
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Frigo Suivi</span>
                </button>
                <button 
                    onClick={() => setShowCalculator(true)}
                    className="bg-white dark:bg-[#151F32] p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center gap-2 hover:bg-slate-50 dark:hover:bg-[#1c273e] transition-colors group"
                >
                    <div className="w-10 h-10 rounded-full bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-500 flex items-center justify-center mb-1 group-hover:scale-110 transition-transform">
                        <Calculator size={20} />
                    </div>
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300">Tarifs/Kg</span>
                </button>
            </div>
        </div>

        {/* Active Delivery Section with Map (En transit) - SWAPPED to Below */}
        <div>
            <div className="flex justify-between items-end mb-4">
                <h3 className="text-xl font-bold text-slate-800 dark:text-white">En transit</h3>
                <button 
                    onClick={() => setActiveTab('history')}
                    className="text-sm font-medium text-cyan-500 hover:text-cyan-400 transition-colors"
                >
                    Voir tout
                </button>
            </div>

            {/* Tracking Card - Live Tracking Style */}
            <div 
                onClick={() => {
                     // Find active order or mock one for interaction
                     const activeOrder = deliveryHistory.find(h => h.status === DeliveryStatus.IN_PROGRESS) || { ...initialHistory[0], id: 'EL-8923-KIN', status: DeliveryStatus.IN_PROGRESS };
                     setSelectedOrder(activeOrder as HistoryItem);
                }}
                className="bg-[#151F32] rounded-[2rem] p-1 shadow-lg shadow-black/20 relative overflow-hidden group cursor-pointer active:scale-95 transition-transform"
            >
                 
                {/* Header Info */}
                <div className="p-5 pb-4 relative z-10 bg-gradient-to-b from-[#151F32] to-[#151F32]/90">
                    <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl bg-[#1c273e] border border-cyan-500/20 flex items-center justify-center text-cyan-400 relative">
                                <Truck size={24} strokeWidth={2} />
                                <div className="absolute -top-1 -right-1 bg-blue-500 w-4 h-4 rounded-full border-2 border-[#1c273e] flex items-center justify-center">
                                    <Snowflake size={8} className="text-white" />
                                </div>
                            </div>
                            <div>
                                <h4 className="text-lg font-bold text-white tracking-wide">EL-8923-KIN</h4>
                                <div className="flex items-center gap-2 mt-1">
                                    <span className="text-[10px] font-mono text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded">POISSON • 50KG</span>
                                </div>
                            </div>
                        </div>
                        <span className="text-[10px] font-bold text-cyan-400 bg-cyan-950/50 border border-cyan-500/20 px-2.5 py-1 rounded-lg uppercase tracking-wide flex items-center gap-1">
                            <LocateFixed size={10} className="animate-pulse" /> Live
                        </span>
                    </div>

                    {/* Live Map Visual Placeholder (IMPROVED ANIMATION) */}
                    <div className="w-full h-40 bg-[#1e293b] rounded-2xl mb-4 relative overflow-hidden border border-slate-700/50 shadow-inner group-hover:border-cyan-500/30 transition-all">
                        
                        {/* 1. Background Environment (Sky/Hills) */}
                        <div className="absolute inset-0">
                             {/* Sky Gradient */}
                             <div className="absolute inset-0 bg-gradient-to-b from-[#0f172a] to-[#1e293b]"></div>
                             
                             {/* Stars / Dots */}
                             <div className="absolute inset-0 opacity-20 bg-[radial-gradient(white_1px,transparent_1px)] [background-size:20px_20px]"></div>

                             {/* Silhouette Mountains (CSS) */}
                             <div className="absolute bottom-10 left-0 right-0 h-12 opacity-30">
                                 <svg viewBox="0 0 400 40" preserveAspectRatio="none" className="w-full h-full fill-slate-500">
                                     <path d="M0,40 L0,20 Q50,0 100,20 T200,20 T300,10 T400,30 L400,40 Z" />
                                 </svg>
                             </div>
                        </div>

                        {/* 2. The Road (RN1) - Perspective */}
                        <div className="absolute bottom-0 left-0 right-0 h-10 bg-[#334155] flex items-center overflow-hidden">
                             {/* Road Markings */}
                             <div className="w-full h-full flex items-center justify-around opacity-50">
                                  {/* Just static dashes for design */}
                                  <div className="w-8 h-1 bg-slate-400/30 rounded-full"></div>
                                  <div className="w-8 h-1 bg-slate-400/30 rounded-full"></div>
                                  <div className="w-8 h-1 bg-slate-400/30 rounded-full"></div>
                                  <div className="w-8 h-1 bg-slate-400/30 rounded-full"></div>
                                  <div className="w-8 h-1 bg-slate-400/30 rounded-full"></div>
                             </div>
                        </div>

                        {/* 3. Trip Progress Line (Top HUD style) */}
                        <div className="absolute top-8 left-10 right-10 h-0.5 bg-slate-600/50 rounded-full">
                            <div 
                                className="h-full bg-cyan-500 shadow-[0_0_8px_#06b6d4]" 
                                style={{ width: `${driverProgress}%` }}
                            ></div>
                            {/* Dots for Start/End */}
                            <div className="absolute top-1/2 -translate-y-1/2 -left-1 w-2 h-2 bg-slate-400 rounded-full"></div>
                            <div className="absolute top-1/2 -translate-y-1/2 -right-1 w-2 h-2 bg-slate-600 rounded-full border border-slate-500"></div>
                        </div>

                        {/* Cities Labels */}
                        <div className="absolute top-4 left-8 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Kinshasa</div>
                        <div className="absolute top-4 right-8 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Matadi</div>

                        {/* 4. The Truck (Isometric-ish) */}
                        <div 
                            className="absolute bottom-3 transition-all duration-300 ease-linear z-10"
                            style={{ left: `calc(${driverProgress}% - 24px)` }}
                        >
                             <div className="relative">
                                  {/* Truck Icon Body */}
                                  <div className="relative z-10">
                                      {/* Cargo Box */}
                                      <div className="w-12 h-7 bg-gradient-to-br from-cyan-500 to-cyan-700 rounded-sm shadow-lg border border-cyan-400/30 flex items-center justify-center">
                                          <div className="flex gap-0.5">
                                              <div className="w-0.5 h-4 bg-cyan-900/20"></div>
                                              <div className="w-0.5 h-4 bg-cyan-900/20"></div>
                                          </div>
                                          {/* Logo */}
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
                                  
                                  {/* Headlight Beam */}
                                  <div className="absolute top-3 left-full w-16 h-8 bg-yellow-400/10 blur-md transform -skew-y-3 rounded-full pointer-events-none"></div>

                                  {/* Info Bubble (Above Truck) */}
                                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur text-slate-900 text-[9px] font-bold px-2 py-0.5 rounded-md shadow-lg whitespace-nowrap transform -translate-y-1 transition-transform">
                                      <span className="flex items-center gap-1">
                                         <Thermometer size={8} className="text-blue-500" /> -2°C
                                      </span>
                                  </div>
                             </div>
                        </div>
                        
                        {/* Dynamic Status Text */}
                        <div className="absolute bottom-1 left-2 bg-slate-900/50 backdrop-blur-sm px-2 py-0.5 rounded text-[9px] text-slate-300 border border-slate-700/50">
                             RN1 • <span className="text-white font-semibold">
                                {driverProgress < 20 ? 'Sortie Kinshasa' : 
                                 driverProgress < 50 ? 'Zone Kasangulu' :
                                 driverProgress < 80 ? 'Zone Kisantu' :
                                 'Arrivée Matadi'}
                             </span>
                        </div>
                    </div>

                    {/* Timeline Labels */}
                    <div className="flex items-center justify-between px-2">
                        <div className="flex flex-col gap-0.5">
                            <span className="text-xs text-white font-bold">Kinshasa</span>
                            <span className="text-[10px] text-slate-500">14:30</span>
                        </div>
                        <div className="flex flex-col items-end gap-0.5">
                            <span className="text-xs text-white font-bold">Matadi</span>
                            <span className="text-[10px] text-slate-500">20:45 (Est.)</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        {/* Recent Activity */}
        <div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4">Historique Expéditions</h3>
            <div className="space-y-3">
                {deliveryHistory.slice(0, 3).map((item) => (
                    <div key={item.id} onClick={() => setSelectedOrder(item)} className="bg-white dark:bg-[#151F32] p-4 rounded-2xl border border-slate-100 dark:border-slate-800/50 flex items-center justify-between cursor-pointer active:scale-95 transition-transform">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400">
                                <Package size={18} />
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{item.desc || 'Colis Standard'}</p>
                                <p className="text-xs text-slate-500 dark:text-slate-500">{item.date}</p>
                            </div>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                            <span className={`text-[10px] font-bold px-2 py-1 rounded-md border flex items-center gap-1 ${getStatusColor(item.status)}`}>
                                {getStatusIcon(item.status)} {item.status === 'CANCELLED' ? 'ANNULÉ' : item.status === DeliveryStatus.COMPLETED ? 'ARRIVÉ' : 'TRANSIT'}
                            </span>
                            <span className="text-xs font-bold text-slate-700 dark:text-white">{item.price}</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    </div>
  );

  const renderHistory = () => {
    // Filter logic
    const filteredHistory = deliveryHistory.filter(item => {
        const query = searchQuery.toLowerCase();
        const matchesSearch = (
            item.id.toLowerCase().includes(query) ||
            item.from.toLowerCase().includes(query) ||
            item.to.toLowerCase().includes(query) ||
            (item.desc && item.desc.toLowerCase().includes(query))
        );

        let matchesDate = true;
        if (filterDate) {
            const today = new Date();
            const yesterday = new Date();
            yesterday.setDate(today.getDate() - 1);
            
            const inputDate = new Date(filterDate);
            // Normalize time parts to avoid timezone issues for simple date comparison
            inputDate.setHours(0,0,0,0);
            today.setHours(0,0,0,0);
            yesterday.setHours(0,0,0,0);

            const isToday = inputDate.getTime() === today.getTime();
            const isYesterday = inputDate.getTime() === yesterday.getTime();
            
            if (isToday) {
                // Check if string contains "Auj" or if it DOES NOT contain "Hier" and matches today's date formatted (unlikely in mock data but good practice)
                matchesDate = item.date.toLowerCase().includes('auj');
            } else if (isYesterday) {
                matchesDate = item.date.toLowerCase().includes('hier');
            } else {
                // Heuristic for "DD MMM" format e.g. "15 Nov"
                const dayStr = inputDate.getDate().toString();
                // French short month
                const monthStr = inputDate.toLocaleString('fr-FR', { month: 'short' }).replace('.', '').toLowerCase(); 
                // item.date e.g. "15 Nov" -> lower "15 nov"
                const targetStr = `${dayStr} ${monthStr}`;
                
                matchesDate = item.date.toLowerCase().includes(targetStr);
            }
        }

        return matchesSearch && matchesDate;
    });

    return (
        <div className="flex flex-col h-full animate-fade-in pb-20">
            <div className="flex items-center gap-2 mb-6">
                <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Historique Fret</h2>
                <div className="h-6 px-2 bg-slate-200 dark:bg-slate-800 rounded-full flex items-center justify-center text-xs font-bold text-slate-600 dark:text-slate-300">
                    {filteredHistory.length}
                </div>
            </div>

            {/* Search Bar and Date Filter */}
            <div className="flex gap-2 mb-6">
                <div className="flex-1 relative">
                    <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input 
                        type="text" 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Rechercher ID ou ville..." 
                        className="w-full pl-10 pr-10 py-3 bg-white dark:bg-[#151F32] border border-slate-100 dark:border-slate-800 rounded-xl text-sm outline-none focus:ring-2 focus:ring-cyan-500 dark:text-white transition-all shadow-sm"
                    />
                    {searchQuery && (
                        <button 
                            onClick={() => setSearchQuery('')}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white"
                        >
                            <X size={16} />
                        </button>
                    )}
                </div>
                
                {/* Date Filter Input */}
                <div className="relative">
                     <input 
                        type="date" 
                        value={filterDate}
                        onChange={(e) => setFilterDate(e.target.value)}
                        className="absolute inset-0 opacity-0 w-full h-full cursor-pointer z-10"
                     />
                     <button className={`w-12 h-11 border rounded-xl flex items-center justify-center transition-all shadow-sm ${filterDate ? 'bg-blue-600 text-white border-blue-600' : 'bg-white dark:bg-[#151F32] border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400'}`}>
                        <Calendar size={20} />
                     </button>
                </div>

                <button className="w-12 h-11 bg-white dark:bg-[#151F32] border border-slate-100 dark:border-slate-800 rounded-xl flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-cyan-500 hover:border-cyan-500/30 transition-all shadow-sm">
                    <Filter size={20} />
                </button>
            </div>

            {/* History List */}
            <div className="space-y-4">
                {filteredHistory.length > 0 ? (
                    filteredHistory.map((item) => (
                        <div key={item.id} onClick={() => setSelectedOrder(item)} className="bg-white dark:bg-[#151F32] p-5 rounded-2xl border border-slate-100 dark:border-slate-800/50 shadow-sm hover:shadow-md transition-shadow cursor-pointer group active:scale-95">
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-900/10 flex items-center justify-center text-blue-600 dark:text-blue-400">
                                        <Package size={20} />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-slate-800 dark:text-white highlight-match">{item.id}</h4>
                                        <span className="text-xs text-slate-400">{item.desc}</span>
                                    </div>
                                </div>
                                <span className={`text-[10px] font-bold px-2.5 py-1.5 rounded-lg border flex items-center gap-1.5 ${getStatusColor(item.status)}`}>
                                    {getStatusIcon(item.status)}
                                    {item.status === 'CANCELLED' ? 'ANNULÉ' : item.status === DeliveryStatus.COMPLETED ? 'ARRIVÉ' : 'TRANSIT'}
                                </span>
                            </div>
                            
                            <div className="flex items-center justify-between pl-1">
                                <div className="flex flex-col gap-1">
                                    <div className="flex items-center gap-2">
                                        <div className="w-1.5 h-1.5 rounded-full bg-slate-300"></div>
                                        <span className="text-xs text-slate-500 dark:text-slate-400">{item.from}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-1.5 h-1.5 rounded-full bg-cyan-500"></div>
                                        <span className="text-sm font-semibold text-slate-800 dark:text-white">{item.to}</span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="font-bold text-slate-800 dark:text-white">{item.price}</span>
                                    <ChevronRight size={18} className="text-slate-300 group-hover:text-cyan-500 transition-colors" />
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="flex flex-col items-center justify-center py-12 text-slate-400">
                        <Search size={48} className="mb-3 opacity-20" />
                        <p className="text-sm font-medium">Aucun résultat trouvé.</p>
                        <p className="text-xs opacity-60 mt-1">Essayez un autre ID ou une autre ville.</p>
                        {filterDate && (
                            <button onClick={() => setFilterDate('')} className="mt-4 text-blue-500 text-xs font-bold hover:underline">
                                Effacer le filtre de date
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
  };

  const renderMessages = () => (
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
                        </div>
                    ))}
                </div>
            </div>
        )}
    </div>
  );

  return (
    <div className="flex flex-col h-full w-full bg-slate-50 dark:bg-[#0B1120] transition-colors duration-300 relative">
      {/* Top Bar */}
      <div className="bg-white dark:bg-[#0B1120] px-6 py-4 pt-12 flex justify-between items-center z-10 sticky top-0 border-b border-transparent dark:border-slate-800/50 transition-colors duration-300">
        <div>
          <h2 className="text-xs text-slate-400 dark:text-slate-500 font-semibold uppercase tracking-wider">Bonjour</h2>
          <h1 className="text-xl font-bold text-slate-800 dark:text-white">Jean Dupont</h1>
        </div>
        <div className="flex gap-2 relative">
             <button 
                 onClick={toggleTheme}
                 className="relative p-2 bg-slate-50 dark:bg-slate-800 rounded-full border border-slate-100 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all duration-300 group active:scale-95"
             >
                 {isDarkMode ? (
                     <Sun size={20} className="text-yellow-500 group-hover:rotate-180 transition-transform duration-500" />
                 ) : (
                     <Moon size={20} className="text-slate-600 group-hover:-rotate-12 transition-transform duration-300" />
                 )}
             </button>

             <button 
                 onClick={() => setShowNotifPanel(!showNotifPanel)}
                 className="relative p-2 bg-slate-50 dark:bg-slate-800 rounded-full border border-slate-100 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors active:scale-95"
             >
                 <Bell size={20} className="text-slate-600 dark:text-slate-300" />
                 {unreadCount > 0 && (
                    <div className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full border border-white dark:border-slate-800"></div>
                 )}
             </button>

             {/* Notification Panel */}
             {showNotifPanel && (
                 <div className="absolute right-0 top-full mt-2 w-80 bg-white dark:bg-[#151F32] rounded-2xl shadow-xl border border-slate-100 dark:border-slate-800 z-50 overflow-hidden animate-in slide-in-from-top-2 fade-in duration-200 origin-top-right">
                     <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
                         <h3 className="font-bold text-slate-800 dark:text-white text-sm">Notifications</h3>
                         {unreadCount > 0 && (
                            <button onClick={markAllAsRead} className="text-xs text-blue-500 font-bold hover:underline">
                                Tout lire
                            </button>
                         )}
                     </div>
                     <div className="max-h-72 overflow-y-auto">
                         {notifications.length === 0 ? (
                             <div className="p-8 text-center text-slate-400 text-xs">Aucune notification</div>
                         ) : (
                             notifications.map(n => (
                                 <div 
                                    key={n.id} 
                                    className={`p-4 border-b border-slate-50 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors flex gap-3 relative group ${!n.read ? 'bg-blue-50/40 dark:bg-blue-900/10' : ''}`}
                                 >
                                      <div className={`mt-1 ${n.color}`}>
                                          <n.icon size={16} />
                                      </div>
                                      <div className="flex-1">
                                          <div className="flex justify-between items-start mb-0.5">
                                              <h4 className={`text-xs font-bold ${!n.read ? 'text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-300'}`}>{n.title}</h4>
                                              <span className="text-[10px] text-slate-400">{n.time}</span>
                                          </div>
                                          <p className={`text-xs ${!n.read ? 'text-slate-700 dark:text-slate-300' : 'text-slate-500 dark:text-slate-500'}`}>
                                              {n.message}
                                          </p>
                                      </div>
                                      {!n.read && (
                                          <div className="absolute right-2 top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                                      )}
                                      <button 
                                        onClick={(e) => deleteNotification(n.id, e)}
                                        className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded transition-all text-slate-400"
                                      >
                                          <X size={12} />
                                      </button>
                                 </div>
                             ))
                         )}
                     </div>
                 </div>
             )}
        </div>
      </div>

      {/* Push Notification Toast */}
      {toast && (
          <div className="absolute top-24 left-4 right-4 z-50 bg-white dark:bg-[#151F32] rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-800 p-4 animate-in slide-in-from-top-5 fade-in duration-300 flex gap-3 items-start cursor-pointer" onClick={() => { setShowNotifPanel(true); setToast(null); }}>
               <div className={`p-2 rounded-full bg-slate-100 dark:bg-slate-800 ${toast.color}`}>
                   <toast.icon size={20} />
               </div>
               <div className="flex-1">
                   <h4 className="font-bold text-slate-800 dark:text-white text-sm">{toast.title}</h4>
                   <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{toast.message}</p>
               </div>
               <button onClick={(e) => { e.stopPropagation(); setToast(null); }} className="text-slate-400 hover:text-slate-600">
                   <X size={16} />
               </button>
          </div>
      )}

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6 no-scrollbar relative">
         {activeTab === 'home' && renderHome()}
         {activeTab === 'history' && renderHistory()}
         {activeTab === 'messages' && renderMessages()}
      </div>

      {/* New Message Modal (Client) */}
      {showNewMessageModal && (
          <div className="absolute inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
              <div className="bg-white dark:bg-[#151F32] w-full max-w-sm rounded-3xl p-6 shadow-2xl animate-in slide-in-from-bottom-10 border border-slate-100 dark:border-slate-700">
                  <div className="flex justify-between items-center mb-6">
                      <h3 className="text-lg font-bold text-slate-800 dark:text-white">Nouveau Message</h3>
                      <button onClick={() => setShowNewMessageModal(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                          <X size={20} className="text-slate-500" />
                      </button>
                  </div>
                  <p className="text-sm text-slate-500 mb-4">Qui souhaitez-vous contacter ?</p>
                  
                  <div className="space-y-3">
                      <button 
                        onClick={() => startNewConversation('Admin')}
                        className="w-full p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl flex items-center gap-4 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors border border-transparent hover:border-blue-200 dark:hover:border-blue-800"
                      >
                          <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600">
                              <User size={24} />
                          </div>
                          <div className="text-left">
                              <h4 className="font-bold text-slate-800 dark:text-white">Service Client</h4>
                              <p className="text-xs text-slate-500">Administrateur</p>
                          </div>
                      </button>

                      <button 
                        onClick={() => startNewConversation('Manager')}
                        className="w-full p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl flex items-center gap-4 hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-colors border border-transparent hover:border-orange-200 dark:hover:border-orange-800"
                      >
                          <div className="w-12 h-12 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center text-orange-600">
                              <User size={24} />
                          </div>
                          <div className="text-left">
                              <h4 className="font-bold text-slate-800 dark:text-white">Manager Dépôt</h4>
                              <p className="text-xs text-slate-500">Gestionnaire Logistique</p>
                          </div>
                      </button>
                  </div>
              </div>
          </div>
      )}

      {/* Other Modals (Shipment Details, Calculator, Send) ... (kept from previous code, abbreviated here for clarity but presumed existing in full implementation) */}
      {selectedOrder && (
          <div className="absolute inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
              <div className="bg-white dark:bg-[#151F32] w-full h-[90%] sm:h-auto sm:max-w-sm sm:rounded-3xl flex flex-col shadow-2xl animate-in slide-in-from-bottom-10 border-t sm:border border-slate-100 dark:border-slate-700 rounded-t-[2rem]">
                  
                  {/* Modal Header */}
                  <div className="px-6 py-5 flex justify-between items-center border-b border-slate-100 dark:border-slate-800">
                      <div>
                          <h3 className="text-xl font-bold text-slate-800 dark:text-white">{selectedOrder.id}</h3>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${getStatusColor(selectedOrder.status)}`}>
                              {selectedOrder.status === 'IN_PROGRESS' ? 'En transit' : selectedOrder.status === 'COMPLETED' ? 'Livré' : 'Annulé'}
                          </span>
                      </div>
                      <button onClick={() => setSelectedOrder(null)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                          <X size={20} className="text-slate-500" />
                      </button>
                  </div>

                  {/* Modal Content */}
                  <div className="flex-1 overflow-y-auto p-6">
                      
                      {/* LIVE MAP (If In Progress) */}
                      {selectedOrder.status === DeliveryStatus.IN_PROGRESS && (
                          <div className="w-full h-40 bg-slate-800 rounded-2xl mb-6 relative overflow-hidden border border-slate-700 shadow-inner">
                              {/* Map Background Pattern */}
                              <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:16px_16px]"></div>
                              
                              {/* Route Line */}
                              <div className="absolute top-1/2 left-4 right-4 h-1.5 bg-slate-600 rounded-full"></div>
                              <div 
                                  className="absolute top-1/2 left-4 h-1.5 bg-cyan-500 rounded-full transition-all duration-300 shadow-[0_0_15px_#06b6d4]" 
                                  style={{ width: `${driverProgress}%` }}
                              ></div>

                              {/* Truck Icon moving */}
                              <div 
                                  className="absolute top-1/2 -mt-4 transition-all duration-300 z-10"
                                  style={{ left: `calc(${driverProgress}% - 4px)` }}
                              >
                                  <div className="p-2 bg-cyan-500 rounded-full shadow-lg shadow-cyan-500/50 border-2 border-[#151F32]">
                                      <Truck size={14} className="text-white fill-white" />
                                  </div>
                                  <div className="absolute inset-0 rounded-full bg-cyan-500 animate-ping opacity-75"></div>
                              </div>

                              {/* Labels */}
                              <div className="absolute bottom-2 left-3 bg-slate-900/90 px-3 py-1.5 rounded-lg border border-slate-700 backdrop-blur-sm">
                                  <div className="flex items-center gap-2">
                                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                                      <span className="text-xs text-white font-bold">Localisation Chauffeur</span>
                                  </div>
                                  <p className="text-[10px] text-slate-400 mt-0.5 ml-4">En mouvement vers {selectedOrder.to}</p>
                              </div>
                          </div>
                      )}

                      {/* Route Visual */}
                      <div className="relative pl-4 border-l-2 border-dashed border-slate-200 dark:border-slate-700 ml-3 mb-8 space-y-8">
                          {/* Departure */}
                          <div className="relative">
                              <div className="absolute -left-[21px] top-1 w-3 h-3 rounded-full bg-blue-500 ring-4 ring-white dark:ring-[#151F32]"></div>
                              <div className="flex flex-col">
                                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Dépôt</span>
                                  <div className="flex justify-between items-start">
                                      <h4 className="font-bold text-lg text-slate-800 dark:text-white">{selectedOrder.from}</h4>
                                      <span className="font-mono text-sm font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">
                                          {selectedOrder.departureTime}
                                      </span>
                                  </div>
                              </div>
                          </div>

                          {/* Duration Badge in middle */}
                          <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-1.5 text-xs font-medium text-slate-400 bg-slate-50 dark:bg-slate-800 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700">
                              <Clock size={12} /> {selectedOrder.duration}
                          </div>

                          {/* Arrival */}
                          <div className="relative">
                              <div className="absolute -left-[21px] top-1 w-3 h-3 rounded-full bg-cyan-500 ring-4 ring-white dark:ring-[#151F32]"></div>
                              <div className="flex flex-col">
                                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Arrivée</span>
                                  <div className="flex justify-between items-start">
                                      <h4 className="font-bold text-lg text-slate-800 dark:text-white">{selectedOrder.to}</h4>
                                      <span className="font-mono text-sm font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">
                                          {selectedOrder.arrivalTime}
                                      </span>
                                  </div>
                              </div>
                          </div>
                      </div>

                      {/* Info Cards */}
                      <div className="grid grid-cols-2 gap-3 mb-6">
                          <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                              <span className="text-xs text-slate-400 block mb-1">Contenu</span>
                              <span className="font-semibold text-slate-700 dark:text-slate-200 text-sm flex items-center gap-1">
                                  <Package size={14} className="text-blue-500" /> {selectedOrder.desc.split(' ')[0]}
                              </span>
                          </div>
                          <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                              <span className="text-xs text-slate-400 block mb-1">Paiement</span>
                              <span className="font-semibold text-slate-700 dark:text-slate-200 text-sm flex items-center gap-1">
                                  <Wallet size={14} className="text-green-500" /> {selectedOrder.paymentMethod}
                              </span>
                          </div>
                      </div>

                      {/* Price Section */}
                      <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-800 p-4 rounded-2xl flex justify-between items-center">
                          <span className="text-sm font-bold text-blue-700 dark:text-blue-300">Coût Total</span>
                          <span className="text-2xl font-black text-blue-700 dark:text-blue-300">{selectedOrder.price}</span>
                      </div>

                      <div className="mt-8">
                          <button onClick={() => setSelectedOrder(null)} className="w-full py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-xl shadow-lg">
                              Fermer
                          </button>
                      </div>
                  </div>
              </div>
          </div>
      )}

      {/* Calculator Modal */}
      {showCalculator && (
          <div className="absolute inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
              <div className="bg-white dark:bg-[#151F32] w-full max-w-sm rounded-3xl p-6 shadow-2xl animate-in slide-in-from-bottom-10 border border-slate-100 dark:border-slate-700">
                  <div className="flex justify-between items-center mb-6">
                      <h3 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        <Calculator className="text-green-500" size={24} />
                        Tarifs Fret
                      </h3>
                      <button onClick={() => setShowCalculator(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                          <X size={20} className="text-slate-500" />
                      </button>
                  </div>

                  <div className="space-y-6">
                      {/* Route Selection */}
                      <div className="relative space-y-4">
                           {/* Connecting Line */}
                           <div className="absolute left-3 top-10 bottom-10 w-0.5 bg-slate-200 dark:bg-slate-700 -z-10"></div>
                           
                           <div className="space-y-1">
                               <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Départ</label>
                               <div className="flex items-center gap-3">
                                   <div className="w-2.5 h-2.5 rounded-full bg-blue-500 ring-4 ring-white dark:ring-[#151F32]"></div>
                                   <select 
                                      value={calcFrom}
                                      onChange={(e) => setCalcFrom(e.target.value)}
                                      className="flex-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3 outline-none focus:border-blue-500 text-slate-800 dark:text-white appearance-none"
                                   >
                                      {CITIES.map(city => <option key={city} value={city}>{city}</option>)}
                                   </select>
                               </div>
                           </div>

                           <div className="space-y-1">
                               <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Destination</label>
                               <div className="flex items-center gap-3">
                                   <div className="w-2.5 h-2.5 rounded-full bg-orange-500 ring-4 ring-white dark:ring-[#151F32]"></div>
                                   <select 
                                      value={calcTo}
                                      onChange={(e) => setCalcTo(e.target.value)}
                                      className="flex-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3 outline-none focus:border-orange-500 text-slate-800 dark:text-white appearance-none"
                                   >
                                      {CITIES.map(city => <option key={city} value={city}>{city}</option>)}
                                   </select>
                               </div>
                           </div>

                           {/* Weight Input */}
                           <div className="space-y-1">
                               <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Poids (Kg)</label>
                               <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3">
                                   <Scale size={16} className="text-slate-400" />
                                   <input 
                                        type="number" 
                                        min="1" 
                                        step="1"
                                        value={weight}
                                        onChange={(e) => setWeight(parseFloat(e.target.value) || 0)}
                                        className="bg-transparent w-full outline-none text-slate-800 dark:text-white"
                                        placeholder="10"
                                   />
                               </div>
                           </div>
                      </div>

                      {/* Price Display */}
                      <div className="bg-slate-50 dark:bg-slate-900 rounded-2xl p-6 text-center border border-slate-100 dark:border-slate-800">
                          <p className="text-slate-500 text-sm mb-1">Estimation du prix</p>
                          <div className="text-4xl font-black text-slate-800 dark:text-white flex items-center justify-center gap-1">
                             {calculatedPrice !== null && calculatedPrice !== 0 ? (
                                <>
                                  <DollarSign size={28} className="text-green-500 mt-1" />
                                  {calculatedPrice.toFixed(2)}
                                </>
                             ) : (
                                <span className="text-xl text-slate-400">Sélectionnez le trajet</span>
                             )}
                          </div>
                          {calculatedPrice !== null && calculatedPrice !== 0 && (
                            <p className="text-xs text-slate-400 mt-2">
                                Tarif: {getRatePerKg(calcFrom, calcTo).toFixed(2)}$ / kg
                            </p>
                          )}
                      </div>
                  </div>
              </div>
          </div>
      )}

      {/* Send Package Modal */}
      {showSendModal && (
          <div className="absolute inset-0 z-50 bg-slate-900/90 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
              <div className="bg-white dark:bg-[#151F32] w-full h-full sm:h-auto sm:max-w-sm sm:rounded-3xl flex flex-col shadow-2xl animate-in slide-in-from-bottom-10 border border-slate-100 dark:border-slate-700 relative overflow-hidden">
                  {/* ... same send modal content ... */}
                   {/* Modal Header */}
                  <div className="px-6 py-4 flex justify-between items-center border-b border-slate-100 dark:border-slate-800">
                      <div>
                          <h3 className="text-lg font-bold text-slate-800 dark:text-white">Expédition Fret</h3>
                          <div className="flex gap-1.5 mt-1.5">
                              <div className={`h-1 rounded-full transition-all duration-300 ${sendStep >= 1 ? 'w-6 bg-blue-600' : 'w-2 bg-slate-200 dark:bg-slate-700'}`}></div>
                              <div className={`h-1 rounded-full transition-all duration-300 ${sendStep >= 2 ? 'w-6 bg-blue-600' : 'w-2 bg-slate-200 dark:bg-slate-700'}`}></div>
                              <div className={`h-1 rounded-full transition-all duration-300 ${sendStep >= 3 ? 'w-6 bg-blue-600' : 'w-2 bg-slate-200 dark:bg-slate-700'}`}></div>
                          </div>
                      </div>
                      <button onClick={resetSendModal} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                          <X size={20} className="text-slate-500" />
                      </button>
                  </div>

                  {/* Modal Body */}
                  <div className="flex-1 overflow-y-auto p-6 relative">
                      {orderSuccess ? (
                          <div className="flex flex-col items-center justify-center h-full text-center animate-fade-in">
                              <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mb-6 text-green-600 dark:text-green-500">
                                  <CheckCircle size={40} />
                              </div>
                              <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">Expédition Reçue !</h2>
                              <p className="text-slate-500 mb-6">Votre fret sera assigné au prochain camion disponible.</p>
                              
                              <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 w-full mb-8">
                                  <p className="text-xs text-slate-400 uppercase font-bold mb-1">ID de suivi</p>
                                  <p className="text-2xl font-mono font-bold text-slate-800 dark:text-white tracking-widest">{orderSuccess}</p>
                              </div>

                              <button onClick={resetSendModal} className="w-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold py-4 rounded-xl">
                                  Retour à l'accueil
                              </button>
                          </div>
                      ) : (
                        <>
                          {/* Step 1: Recipient Info */}
                          {sendStep === 1 && (
                              <div className="space-y-5 animate-fade-in">
                                  <h4 className="font-semibold text-slate-800 dark:text-white mb-2">Destinataire & Trajet</h4>
                                  
                                  {/* Route */}
                                  <div className="grid grid-cols-2 gap-3">
                                      <div className="space-y-1">
                                          <label className="text-xs font-bold text-slate-400 uppercase ml-1">Départ</label>
                                          <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5">
                                              <select 
                                                  value={sendData.fromCity} 
                                                  onChange={(e) => handleSendDataChange('fromCity', e.target.value)}
                                                  className="bg-transparent w-full text-sm outline-none font-medium text-slate-800 dark:text-white"
                                              >
                                                  {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                                              </select>
                                          </div>
                                      </div>
                                      <div className="space-y-1">
                                          <label className="text-xs font-bold text-slate-400 uppercase ml-1">Destination</label>
                                          <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5">
                                              <select 
                                                  value={sendData.toCity} 
                                                  onChange={(e) => handleSendDataChange('toCity', e.target.value)}
                                                  className="bg-transparent w-full text-sm outline-none font-medium text-slate-800 dark:text-white"
                                              >
                                                  {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                                              </select>
                                          </div>
                                      </div>
                                  </div>

                                  <div className="space-y-1">
                                      <label className="text-xs font-bold text-slate-400 uppercase ml-1">Nom du Destinataire</label>
                                      <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all">
                                          <User size={18} className="text-slate-400" />
                                          <input 
                                              type="text" 
                                              value={sendData.recipientName}
                                              onChange={(e) => handleSendDataChange('recipientName', e.target.value)}
                                              placeholder="Ex: Boucherie Centrale" 
                                              className="bg-transparent w-full outline-none text-slate-800 dark:text-white text-sm"
                                          />
                                      </div>
                                  </div>

                                  <div className="space-y-1">
                                      <label className="text-xs font-bold text-slate-400 uppercase ml-1">Téléphone</label>
                                      <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all">
                                          <Phone size={18} className="text-slate-400" />
                                          <input 
                                              type="tel" 
                                              value={sendData.recipientPhone}
                                              onChange={(e) => handleSendDataChange('recipientPhone', e.target.value)}
                                              placeholder="+243..." 
                                              className="bg-transparent w-full outline-none text-slate-800 dark:text-white text-sm"
                                          />
                                      </div>
                                  </div>
                              </div>
                          )}

                          {/* Step 2: Package Info */}
                          {sendStep === 2 && (
                              <div className="space-y-5 animate-fade-in">
                                  <h4 className="font-semibold text-slate-800 dark:text-white mb-2">Marchandise</h4>

                                  <div className="space-y-1">
                                      <label className="text-xs font-bold text-slate-400 uppercase ml-1">Type de Produit</label>
                                      <div className="grid grid-cols-3 gap-2">
                                          {['Viande', 'Poisson', 'Volaille'].map(cat => (
                                              <button
                                                  key={cat}
                                                  onClick={() => handleSendDataChange('productType', cat)}
                                                  className={`py-3 rounded-xl text-xs font-bold border transition-all ${sendData.productType === cat ? 'bg-blue-600 text-white border-blue-600' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-500'}`}
                                              >
                                                  {cat === 'Poisson' ? '🐟' : cat === 'Volaille' ? '🐔' : '🥩'} {cat}
                                              </button>
                                          ))}
                                      </div>
                                  </div>
                                  
                                  <div className="space-y-1">
                                      <label className="text-xs font-bold text-slate-400 uppercase ml-1">Conservation</label>
                                      <div className="grid grid-cols-2 gap-2">
                                          {['Congelé', 'Frais'].map(cons => (
                                              <button
                                                  key={cons}
                                                  onClick={() => handleSendDataChange('conservation', cons)}
                                                  className={`py-3 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-2 ${sendData.conservation === cons ? 'bg-cyan-600 text-white border-cyan-600' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-500'}`}
                                              >
                                                  {cons === 'Congelé' ? <Snowflake size={16} /> : <Thermometer size={16} />} {cons}
                                              </button>
                                          ))}
                                      </div>
                                  </div>

                                  <div className="space-y-1">
                                      <label className="text-xs font-bold text-slate-400 uppercase ml-1">Poids (Kg)</label>
                                      <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3">
                                          <Scale size={18} className="text-slate-400" />
                                          <input 
                                              type="number" 
                                              value={sendData.weight}
                                              onChange={(e) => handleSendDataChange('weight', parseFloat(e.target.value) || 0)}
                                              step="1"
                                              min="1"
                                              className="bg-transparent w-full outline-none text-slate-800 dark:text-white text-lg font-bold"
                                          />
                                          <span className="text-xs font-bold text-slate-400">KG</span>
                                      </div>
                                  </div>
                              </div>
                          )}

                          {/* Step 3: Payment & Summary */}
                          {sendStep === 3 && (
                              <div className="space-y-5 animate-fade-in">
                                  <h4 className="font-semibold text-slate-800 dark:text-white mb-2">Résumé & Paiement</h4>

                                  {/* Route Summary */}
                                  <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center justify-between">
                                      <div className="flex flex-col">
                                          <span className="text-xs text-slate-400">Départ</span>
                                          <span className="font-bold text-slate-800 dark:text-white">{sendData.fromCity}</span>
                                      </div>
                                      <ArrowRight size={16} className="text-slate-300" />
                                      <div className="flex flex-col items-end">
                                          <span className="text-xs text-slate-400">Destination</span>
                                          <span className="font-bold text-slate-800 dark:text-white">{sendData.toCity}</span>
                                      </div>
                                  </div>

                                  {/* Price Card */}
                                  <div className="bg-blue-600 p-5 rounded-2xl text-white shadow-lg shadow-blue-500/20 flex flex-col items-center">
                                      <span className="text-blue-200 text-xs uppercase font-bold mb-1">Total à payer</span>
                                      <div className="text-4xl font-black flex items-start">
                                          <span className="text-2xl mt-1">$</span>
                                          {sendPrice.toFixed(2)}
                                      </div>
                                      <div className="mt-3 flex gap-2 text-xs bg-blue-700/50 px-3 py-1 rounded-full border border-blue-500/30">
                                          <Scale size={12} className="mt-0.5" /> {sendData.weight} kg • {getRatePerKg(sendData.fromCity, sendData.toCity).toFixed(2)}$/kg
                                      </div>
                                  </div>

                                  {/* Payment Method */}
                                  <div className="space-y-2">
                                      <label className="text-xs font-bold text-slate-400 uppercase ml-1">Mode de paiement</label>
                                      <div className="grid grid-cols-1 gap-2">
                                          <button 
                                              onClick={() => handleSendDataChange('paymentMethod', 'mobile')}
                                              className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${sendData.paymentMethod === 'mobile' ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-500 text-blue-800 dark:text-white' : 'border-slate-200 dark:border-slate-700 text-slate-500'}`}
                                          >
                                              <div className={`p-2 rounded-full ${sendData.paymentMethod === 'mobile' ? 'bg-blue-500 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>
                                                  <Wallet size={18} />
                                              </div>
                                              <span className="font-medium text-sm">M-Pesa / Mobile Money</span>
                                              {sendData.paymentMethod === 'mobile' && <CheckCircle size={18} className="ml-auto text-blue-500" />}
                                          </button>
                                      </div>
                                  </div>
                              </div>
                          )}
                        </>
                      )}
                  </div>

                  {/* Footer Buttons */}
                  {!orderSuccess && (
                      <div className="p-6 pt-2 bg-white dark:bg-[#151F32]">
                          <div className="flex gap-3">
                              {sendStep > 1 && (
                                  <button 
                                      onClick={() => setSendStep(prev => prev - 1)}
                                      className="px-4 py-4 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                                  >
                                      <ArrowLeft size={20} />
                                  </button>
                              )}
                              <button 
                                  onClick={() => {
                                      if (sendStep < 3) setSendStep(prev => prev + 1);
                                      else handleSendSubmit();
                                  }}
                                  className="flex-1 bg-slate-900 dark:bg-blue-600 text-white font-bold py-4 rounded-xl shadow-lg hover:opacity-90 transition-all flex items-center justify-center gap-2"
                              >
                                  {sendStep === 3 ? 'Confirmer Expédition' : 'Suivant'}
                                  {sendStep < 3 && <ArrowRight size={20} />}
                              </button>
                          </div>
                      </div>
                  )}
              </div>
          </div>
      )}

      {/* Bottom Nav */}
      <div className="bg-white dark:bg-[#0B1120] border-t border-slate-200 dark:border-slate-800 px-6 py-4 pb-8 flex justify-around sticky bottom-0 z-10">
        <button 
            onClick={() => setActiveTab('home')}
            className={`flex flex-col items-center gap-1.5 transition-colors ${activeTab === 'home' ? 'text-cyan-500' : 'text-slate-400 dark:text-slate-600 hover:text-slate-600 dark:hover:text-slate-400'}`}
        >
            <Package size={24} strokeWidth={activeTab === 'home' ? 2.5 : 2} />
            <span className={`text-[10px] ${activeTab === 'home' ? 'font-bold' : 'font-medium'}`}>Accueil</span>
        </button>
        <button 
            onClick={() => setActiveTab('history')}
            className={`flex flex-col items-center gap-1.5 transition-colors ${activeTab === 'history' ? 'text-cyan-500' : 'text-slate-400 dark:text-slate-600 hover:text-slate-600 dark:hover:text-slate-400'}`}
        >
            <Truck size={24} strokeWidth={activeTab === 'history' ? 2.5 : 2} />
            <span className={`text-[10px] ${activeTab === 'history' ? 'font-bold' : 'font-medium'}`}>Fret</span>
        </button>
        <button 
            onClick={() => setActiveTab('messages')}
            className={`flex flex-col items-center gap-1.5 transition-colors relative ${activeTab === 'messages' ? 'text-cyan-500' : 'text-slate-400 dark:text-slate-600 hover:text-slate-600 dark:hover:text-slate-400'}`}
        >
            <div className="relative">
                <MessageSquare size={24} strokeWidth={activeTab === 'messages' ? 2.5 : 2} />
                {unreadMsgCount > 0 && (
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white dark:border-[#0B1120]"></div>
                )}
            </div>
            <span className={`text-[10px] ${activeTab === 'messages' ? 'font-bold' : 'font-medium'}`}>Msgs</span>
        </button>
        <button 
            onClick={onProfileClick}
            className="flex flex-col items-center gap-1.5 text-slate-400 dark:text-slate-600 hover:text-slate-600 dark:hover:text-slate-400 transition-colors" 
        >
            <User size={24} />
            <span className="text-[10px] font-medium">Profil</span>
        </button>
      </div>
    </div>
  );
};

export default DashboardScreen;