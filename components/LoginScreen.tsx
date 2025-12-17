import React, { useState } from 'react';
import { Eye, EyeOff, Mail, Lock, ArrowLeft, User, Truck, Shield, ClipboardCheck, ChevronRight } from 'lucide-react';
import Logo from './Logo';
import { UserRole } from '../types';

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
  const [selectedRole, setSelectedRole] = useState<UserRole>(UserRole.CLIENT);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // Simulate network request
    setTimeout(() => {
      setIsLoading(false);
      onLogin(selectedRole);
    }, 1500);
  };

  const handleSocialLogin = (provider: 'google' | 'apple') => {
    setIsLoading(true);
    // Simulate OAuth delay
    setTimeout(() => {
        setIsLoading(false);
        onLogin(selectedRole);
    }, 1500);
  };

  // Helper to get role specifics
  const getRoleStyle = (role: UserRole) => {
      const isSelected = selectedRole === role;
      switch (role) {
          case UserRole.DRIVER:
              return isSelected 
                  ? 'bg-orange-50 border-orange-500 text-orange-600 dark:bg-orange-900/20 dark:border-orange-500 dark:text-orange-400' 
                  : 'hover:bg-orange-50/50 border-slate-100 dark:border-slate-800 text-slate-500';
          case UserRole.MANAGER:
              return isSelected 
                  ? 'bg-purple-50 border-purple-500 text-purple-600 dark:bg-purple-900/20 dark:border-purple-500 dark:text-purple-400' 
                  : 'hover:bg-purple-50/50 border-slate-100 dark:border-slate-800 text-slate-500';
          case UserRole.ADMIN:
              return isSelected 
                  ? 'bg-red-50 border-red-500 text-red-600 dark:bg-red-900/20 dark:border-red-500 dark:text-red-400' 
                  : 'hover:bg-red-50/50 border-slate-100 dark:border-slate-800 text-slate-500';
          default: // CLIENT
              return isSelected 
                  ? 'bg-blue-50 border-blue-600 text-blue-600 dark:bg-blue-900/20 dark:border-blue-500 dark:text-blue-400' 
                  : 'hover:bg-blue-50/50 border-slate-100 dark:border-slate-800 text-slate-500';
      }
  };

  return (
    <div className="flex flex-col h-full w-full bg-white dark:bg-[#0B1120] relative transition-colors duration-500">
      
      {/* Header Navigation */}
      <div className="px-6 pt-12 pb-2 flex items-center z-10">
        <button 
          onClick={onBack}
          className="w-10 h-10 -ml-2 rounded-full flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-800 dark:text-white"
        >
          <ArrowLeft size={24} />
        </button>
      </div>

      <div className="px-8 flex flex-col flex-1 overflow-y-auto no-scrollbar pb-8">
        
        {/* Brand & Welcome */}
        <div className="flex flex-col items-center mb-8 animate-fade-in">
          <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-[2rem]">
             <Logo size={60} className="text-blue-600 dark:text-blue-400" />
          </div>
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Bon retour</h2>
          <p className="text-slate-500 dark:text-slate-400 text-center text-sm">
            Entrez vos identifiants pour accéder à votre espace <span className="font-semibold text-slate-800 dark:text-white lowercase">{selectedRole}</span>.
          </p>
        </div>

        {/* Role Selector Grid */}
        <div className="grid grid-cols-2 gap-3 mb-8 animate-slide-up">
            {[
                { id: UserRole.CLIENT, label: 'Client', icon: User },
                { id: UserRole.DRIVER, label: 'Chauffeur', icon: Truck },
                { id: UserRole.MANAGER, label: 'Manager', icon: ClipboardCheck },
                { id: UserRole.ADMIN, label: 'Admin', icon: Shield },
            ].map((role) => (
                <button
                    key={role.id}
                    type="button"
                    onClick={() => setSelectedRole(role.id)}
                    className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all duration-300 active:scale-95 ${getRoleStyle(role.id)}`}
                >
                    <role.icon size={24} className="mb-2" strokeWidth={2.5} />
                    <span className="text-xs font-bold">{role.label}</span>
                </button>
            ))}
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 animate-slide-up" style={{ animationDelay: '100ms' }}>
          
          {/* Email */}
          <div className="group bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-3 focus-within:ring-2 focus-within:ring-blue-500 focus-within:bg-white dark:focus-within:bg-[#151F32] transition-all">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 block">Email</label>
            <div className="flex items-center gap-3">
               <Mail size={20} className="text-slate-400 group-focus-within:text-blue-500 transition-colors" />
               <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder={
                    selectedRole === UserRole.DRIVER ? "chauffeur@elembo.com" : "exemple@email.com"
                }
                className="w-full bg-transparent outline-none text-slate-800 dark:text-white font-medium placeholder-slate-300 dark:placeholder-slate-600"
              />
            </div>
          </div>

          {/* Password */}
          <div className="group bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-3 focus-within:ring-2 focus-within:ring-blue-500 focus-within:bg-white dark:focus-within:bg-[#151F32] transition-all">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 block">Mot de passe</label>
            <div className="flex items-center gap-3">
               <Lock size={20} className="text-slate-400 group-focus-within:text-blue-500 transition-colors" />
               <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className="w-full bg-transparent outline-none text-slate-800 dark:text-white font-medium placeholder-slate-300 dark:placeholder-slate-600"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {/* Forgot Password Link */}
          <div className="flex justify-end">
            <button 
                type="button" 
                onClick={onForgotPasswordClick}
                className="text-sm font-semibold text-blue-600 dark:text-blue-400 hover:opacity-80 transition-opacity"
            >
                Mot de passe oublié ?
            </button>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className={`mt-4 w-full bg-slate-900 dark:bg-blue-600 text-white font-bold py-4 rounded-2xl shadow-xl shadow-slate-900/20 dark:shadow-blue-600/30 transition-all active:scale-95 flex justify-center items-center gap-2 group ${isLoading ? 'opacity-80 cursor-not-allowed' : 'hover:bg-slate-800 dark:hover:bg-blue-500'}`}
          >
            {isLoading ? (
              <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <span>Se connecter</span>
                <ChevronRight size={20} className="opacity-70 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </form>

        {/* Social Login Divider */}
        <div className="my-8 relative flex items-center justify-center">
            <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200 dark:border-slate-800"></div>
            </div>
            <span className="relative bg-white dark:bg-[#0B1120] px-4 text-xs font-bold text-slate-400 uppercase tracking-widest">
                Ou continuer avec
            </span>
        </div>

        {/* Social Buttons */}
        <div className="flex gap-4">
            <button 
              type="button"
              onClick={() => handleSocialLogin('google')}
              className="flex-1 py-3.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex justify-center items-center hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors active:scale-95"
            >
              <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="w-6 h-6" />
            </button>
            <button 
              type="button"
              onClick={() => handleSocialLogin('apple')}
              className="flex-1 py-3.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex justify-center items-center hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors active:scale-95"
            >
               <img src="https://www.svgrepo.com/show/475633/apple-color.svg" alt="Apple" className="w-6 h-6" />
            </button>
        </div>
        
        {/* Register Footer */}
        <div className="mt-8 text-center pb-4">
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Pas encore de compte ?{' '}
            <button 
                onClick={onRegisterClick}
                className="text-blue-600 dark:text-blue-400 font-bold hover:underline"
            >
                Créer un compte
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;