import React, { useEffect, useState } from 'react';
import Logo from './Logo';

interface WelcomeScreenProps {
  onStart: () => void;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onStart }) => {
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    // Trigger animation on mount
    const timer = setTimeout(() => setAnimate(true), 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="flex flex-col items-center justify-between h-full w-full bg-slate-50 dark:bg-slate-950 p-8 pb-12 pt-20 relative overflow-hidden transition-colors duration-300">
      
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-1/2 bg-blue-100 dark:bg-blue-900/10 rounded-b-[50%] opacity-50 -z-10 transform scale-125"></div>

      <div className={`flex flex-col items-center transition-all duration-1000 ease-out transform ${animate ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
        {/* Logo Container - Blue Background to make the White Logo pop */}
        <div className="mb-10 p-8 bg-blue-600 rounded-[2.5rem] shadow-2xl shadow-blue-600/30 dark:shadow-blue-900/40 text-white">
          <Logo size={120} />
        </div>
        
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2 tracking-tight text-center">
          Elembo Livraison
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-center text-lg max-w-[280px] leading-relaxed">
          Vos colis, livrés avec soin et rapidité.
        </p>
      </div>

      <div className={`w-full max-w-sm flex flex-col gap-4 transition-all duration-1000 delay-300 ease-out transform ${animate ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
        <div className="flex flex-col items-center mb-6">
           {/* Pagination dots */}
          <div className="flex gap-2 mb-6">
            <div className="w-2.5 h-2.5 rounded-full bg-blue-600"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-700"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-700"></div>
          </div>
          
          <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200 mb-2">Bienvenue</h2>
          <p className="text-sm text-slate-400 dark:text-slate-500 text-center px-4">
            Connectez-vous pour suivre vos commandes en temps réel et gérer vos livraisons.
          </p>
        </div>

        <button 
          onClick={onStart}
          className="w-full bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-500 text-white font-bold py-4 rounded-2xl shadow-xl shadow-slate-900/20 dark:shadow-blue-900/30 active:scale-95 transition-all flex items-center justify-center group"
        >
          <span className="text-lg">Commencez</span>
          <svg className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default WelcomeScreen;