import React, { useState, useRef } from 'react';
import { ArrowLeft, Camera, User, Mail, Phone, MapPin, LogOut, Save, Package, Truck } from 'lucide-react';

interface ProfileScreenProps {
  onBack: () => void;
  onLogout: () => void;
}

const ProfileScreen: React.FC<ProfileScreenProps> = ({ onBack, onLogout }) => {
  const [name, setName] = useState('Jean Dupont');
  const [email, setEmail] = useState('jean.dupont@email.com');
  const [phone, setPhone] = useState('+243 81 123 4567');
  const [address, setAddress] = useState('Kinshasa, Gombe');
  const [avatar, setAvatar] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setAvatar(imageUrl);
    }
  };

  const handleSave = () => {
    setIsEditing(false);
    // Logic to save profile would go here
  };

  return (
    <div className="flex flex-col h-full w-full bg-slate-50 dark:bg-[#0B1120] transition-colors duration-300">
      {/* Header */}
      <div className="bg-white dark:bg-[#0B1120] px-6 py-4 pt-12 flex items-center gap-4 sticky top-0 z-10 border-b border-slate-100 dark:border-slate-800">
        <button onClick={onBack} className="text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 p-2 rounded-full -ml-2 transition-colors">
            <ArrowLeft size={24} />
        </button>
        <h1 className="text-xl font-bold text-slate-800 dark:text-white">Mon Profil</h1>
      </div>

      <div className="flex-1 overflow-y-auto p-6 no-scrollbar">
        
        {/* Avatar Section */}
        <div className="flex flex-col items-center mb-8">
            <div className="relative group">
                <div className="w-28 h-28 rounded-full bg-slate-200 dark:bg-slate-800 border-4 border-white dark:border-[#151F32] shadow-lg overflow-hidden flex items-center justify-center">
                    {avatar ? (
                        <img src={avatar} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                        <User size={48} className="text-slate-400 dark:text-slate-500" />
                    )}
                </div>
                <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute bottom-0 right-0 bg-blue-600 text-white p-2.5 rounded-full shadow-lg border-2 border-white dark:border-[#0B1120] hover:bg-blue-700 transition-colors"
                >
                    <Camera size={16} />
                </button>
                <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*"
                    onChange={handleFileChange}
                />
            </div>
            <h2 className="mt-4 text-xl font-bold text-slate-800 dark:text-white">{name}</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm">Client Premium</p>
        </div>

        {/* Form Fields */}
        <div className="space-y-4 mb-8">
            <div className="bg-white dark:bg-[#151F32] p-4 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-sm font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Informations Personnelles</h3>
                    {!isEditing ? (
                        <button onClick={() => setIsEditing(true)} className="text-blue-600 dark:text-blue-400 text-sm font-medium hover:underline">Modifier</button>
                    ) : (
                        <button onClick={handleSave} className="text-green-600 dark:text-green-400 text-sm font-medium hover:underline flex items-center gap-1">
                            <Save size={14} /> Enregistrer
                        </button>
                    )}
                </div>
                
                <div className="space-y-4">
                    <div className="space-y-1">
                        <label className="text-xs text-slate-400 font-medium ml-1">Nom complet</label>
                        <div className={`flex items-center gap-3 bg-slate-50 dark:bg-slate-900/50 p-3 rounded-xl border border-transparent transition-all ${isEditing ? 'focus-within:border-blue-500/50 focus-within:bg-white dark:focus-within:bg-slate-900' : ''}`}>
                            <User size={18} className="text-slate-400" />
                            <input 
                                type="text" 
                                value={name} 
                                onChange={(e) => setName(e.target.value)}
                                disabled={!isEditing}
                                className="bg-transparent w-full outline-none text-slate-800 dark:text-white disabled:opacity-70 disabled:cursor-not-allowed"
                            />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs text-slate-400 font-medium ml-1">Email</label>
                        <div className={`flex items-center gap-3 bg-slate-50 dark:bg-slate-900/50 p-3 rounded-xl border border-transparent transition-all ${isEditing ? 'focus-within:border-blue-500/50 focus-within:bg-white dark:focus-within:bg-slate-900' : ''}`}>
                            <Mail size={18} className="text-slate-400" />
                            <input 
                                type="email" 
                                value={email} 
                                onChange={(e) => setEmail(e.target.value)}
                                disabled={!isEditing}
                                className="bg-transparent w-full outline-none text-slate-800 dark:text-white disabled:opacity-70 disabled:cursor-not-allowed"
                            />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs text-slate-400 font-medium ml-1">Téléphone</label>
                        <div className={`flex items-center gap-3 bg-slate-50 dark:bg-slate-900/50 p-3 rounded-xl border border-transparent transition-all ${isEditing ? 'focus-within:border-blue-500/50 focus-within:bg-white dark:focus-within:bg-slate-900' : ''}`}>
                            <Phone size={18} className="text-slate-400" />
                            <input 
                                type="tel" 
                                value={phone} 
                                onChange={(e) => setPhone(e.target.value)}
                                disabled={!isEditing}
                                className="bg-transparent w-full outline-none text-slate-800 dark:text-white disabled:opacity-70 disabled:cursor-not-allowed"
                            />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs text-slate-400 font-medium ml-1">Adresse par défaut</label>
                        <div className={`flex items-center gap-3 bg-slate-50 dark:bg-slate-900/50 p-3 rounded-xl border border-transparent transition-all ${isEditing ? 'focus-within:border-blue-500/50 focus-within:bg-white dark:focus-within:bg-slate-900' : ''}`}>
                            <MapPin size={18} className="text-slate-400" />
                            <input 
                                type="text" 
                                value={address} 
                                onChange={(e) => setAddress(e.target.value)}
                                disabled={!isEditing}
                                className="bg-transparent w-full outline-none text-slate-800 dark:text-white disabled:opacity-70 disabled:cursor-not-allowed"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>

        {/* Logout Button */}
        <button 
            onClick={onLogout}
            className="w-full bg-red-50 dark:bg-red-900/10 text-red-600 dark:text-red-400 p-4 rounded-xl flex items-center justify-center gap-2 font-semibold hover:bg-red-100 dark:hover:bg-red-900/20 transition-colors mb-4"
        >
            <LogOut size={20} />
            Se déconnecter
        </button>
      </div>

       {/* Bottom Nav */}
      <div className="bg-white dark:bg-[#0B1120] border-t border-slate-200 dark:border-slate-800 px-6 py-4 pb-8 flex justify-around sticky bottom-0 z-10">
        <button className="flex flex-col items-center gap-1.5 text-slate-400 dark:text-slate-600 hover:text-slate-600 dark:hover:text-slate-400 transition-colors" onClick={onBack}>
            <Package size={24} />
            <span className="text-[10px] font-medium">Accueil</span>
        </button>
        <button className="flex flex-col items-center gap-1.5 text-slate-400 dark:text-slate-600 hover:text-slate-600 dark:hover:text-slate-400 transition-colors">
            <Truck size={24} />
            <span className="text-[10px] font-medium">Livraisons</span>
        </button>
        <button className="flex flex-col items-center gap-1.5 text-cyan-500">
            <User size={24} />
            <span className="text-[10px] font-bold">Profil</span>
        </button>
      </div>
    </div>
  );
};

export default ProfileScreen;