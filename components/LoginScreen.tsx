
import React, { useState } from 'react';
import { Eye, EyeOff, Mail, Lock, ArrowLeft, User, Truck, Shield, ClipboardCheck, ChevronRight, AlertCircle } from 'lucide-react';
import Logo from './Logo';
import { UserRole } from '../types';
import { FirestoreService } from '../lib/db';

interface LoginScreenProps {
  onLogin: (role: UserRole) => void;
  onBack: () => void;
  onRegisterClick: () => void;
  onForgotPasswordClick: () => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin, onBack, onRegisterClick, onForgotPasswordClick }) => {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
        const users = await FirestoreService.getUsers();
        const user = users.find(u => 
            u.email.toLowerCase() === email.toLowerCase() && 
            u.password === password
        );

        setTimeout(() => {
            setIsLoading(false);
            if (user) {
                onLogin(user.role as UserRole);
            } else {
                setError("Email ou mot de passe incorrect.");
            }
        }, 1200);
    } catch (err) {
        setError("Erreur technique de base de données.");
        setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full w-full bg-white dark:bg-[#0B1120] relative transition-colors duration-500">
      <div className="px-6 pt-12 pb-2 flex items-center z-10">
        <button onClick={onBack} className="w-10 h-10 -ml-2 rounded-full flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-white">
          <ArrowLeft size={24} />
        </button>
      </div>

      <div className="px-8 flex flex-col flex-1 overflow-y-auto no-scrollbar pb-8">
        <div className="flex flex-col items-center mb-8">
          <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-[2rem]">
             <Logo size={60} className="text-blue-600 dark:text-blue-400" />
          </div>
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Connexion</h2>
          <p className="text-slate-500 dark:text-slate-400 text-center text-sm">Base de données synchronisée.</p>
        </div>

        {error && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-xs font-bold flex items-center gap-2 animate-in fade-in">
                <AlertCircle size={16} /> {error}
            </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-3">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 block">Email</label>
            <div className="flex items-center gap-3">
               <Mail size={18} className="text-slate-400" />
               <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="nom@elembo.com" className="w-full bg-transparent outline-none text-slate-800 dark:text-white" />
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-3">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 block">Mot de passe</label>
            <div className="flex items-center gap-3">
               <Lock size={18} className="text-slate-400" />
               <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="••••••••" className="w-full bg-transparent outline-none text-slate-800 dark:text-white" />
               <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-slate-400 p-1">
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
               </button>
            </div>
          </div>

          <button type="submit" disabled={isLoading} className="mt-4 w-full bg-slate-900 dark:bg-blue-600 text-white font-bold py-4 rounded-2xl shadow-xl active:scale-95 transition-all flex justify-center items-center gap-2">
            {isLoading ? <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <span>Se connecter</span>}
          </button>
        </form>

        <div className="mt-8 text-center pb-4">
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Nouveau sur Elembo ? <button onClick={onRegisterClick} className="text-blue-600 dark:text-blue-400 font-bold">S'inscrire</button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;
