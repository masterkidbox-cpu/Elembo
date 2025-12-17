import React, { useState, useEffect } from 'react';
import { AppScreen, UserRole } from './types';
import WelcomeScreen from './components/WelcomeScreen';
import LoginScreen from './components/LoginScreen';
import RegisterScreen from './components/RegisterScreen';
import ForgotPasswordScreen from './components/ForgotPasswordScreen';
import DashboardScreen from './components/DashboardScreen';
import DriverDashboard from './components/DriverDashboard';
import ManagerDashboard from './components/ManagerDashboard';
import AdminDashboard from './components/AdminDashboard';
import ProfileScreen from './components/ProfileScreen';
import SupportChat from './components/SupportChat';

const App: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<AppScreen>(AppScreen.WELCOME);
  const [userRole, setUserRole] = useState<UserRole>(UserRole.CLIENT);
  const [isDarkMode, setIsDarkMode] = useState(true);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const toggleTheme = () => {
    setIsDarkMode(prev => !prev);
  };

  const navigateTo = (screen: AppScreen) => {
    setCurrentScreen(screen);
  };

  const handleLogin = (role: UserRole) => {
    setUserRole(role);
    if (role === UserRole.DRIVER) {
        navigateTo(AppScreen.DRIVER_DASHBOARD);
    } else if (role === UserRole.MANAGER) {
        navigateTo(AppScreen.MANAGER_DASHBOARD);
    } else if (role === UserRole.ADMIN) {
        navigateTo(AppScreen.ADMIN_DASHBOARD);
    } else {
        navigateTo(AppScreen.DASHBOARD);
    }
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case AppScreen.WELCOME:
        return <WelcomeScreen onStart={() => navigateTo(AppScreen.LOGIN)} />;
      case AppScreen.LOGIN:
        return (
          <LoginScreen 
            onLogin={handleLogin} 
            onBack={() => navigateTo(AppScreen.WELCOME)}
            onRegisterClick={() => navigateTo(AppScreen.REGISTER)}
            onForgotPasswordClick={() => navigateTo(AppScreen.FORGOT_PASSWORD)}
          />
        );
      case AppScreen.REGISTER:
        return (
          <RegisterScreen 
            onRegisterSuccess={() => navigateTo(AppScreen.DASHBOARD)}
            onLoginClick={() => navigateTo(AppScreen.LOGIN)}
            onBack={() => navigateTo(AppScreen.LOGIN)}
          />
        );
      case AppScreen.FORGOT_PASSWORD:
        return (
          <ForgotPasswordScreen 
            onBack={() => navigateTo(AppScreen.LOGIN)}
          />
        );
      case AppScreen.DASHBOARD:
        return (
          <DashboardScreen 
            onProfileClick={() => navigateTo(AppScreen.PROFILE)} 
            toggleTheme={toggleTheme}
            isDarkMode={isDarkMode}
          />
        );
      case AppScreen.DRIVER_DASHBOARD:
        return (
          <DriverDashboard 
            onLogout={() => navigateTo(AppScreen.WELCOME)}
            toggleTheme={toggleTheme}
            isDarkMode={isDarkMode}
          />
        );
      case AppScreen.MANAGER_DASHBOARD:
        return (
          <ManagerDashboard 
            onLogout={() => navigateTo(AppScreen.WELCOME)}
            toggleTheme={toggleTheme}
            isDarkMode={isDarkMode}
          />
        );
      case AppScreen.ADMIN_DASHBOARD:
        return (
          <AdminDashboard 
            onLogout={() => navigateTo(AppScreen.WELCOME)}
            toggleTheme={toggleTheme}
            isDarkMode={isDarkMode}
          />
        );
      case AppScreen.PROFILE:
        return (
          <ProfileScreen 
            onBack={() => navigateTo(AppScreen.DASHBOARD)}
            onLogout={() => navigateTo(AppScreen.WELCOME)}
          />
        );
      default:
        return <WelcomeScreen onStart={() => navigateTo(AppScreen.LOGIN)} />;
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-slate-100 dark:bg-slate-900 transition-colors duration-500 overflow-hidden">
      {/* Mobile Frame Container */}
      <div className="w-full h-screen sm:h-[844px] sm:w-[390px] bg-white dark:bg-[#0B1120] sm:rounded-[3rem] sm:border-[8px] sm:border-slate-800 shadow-2xl overflow-hidden relative font-sans transition-colors duration-500">
        {renderScreen()}
        
        {/* Support Chat is available everywhere except Welcome screen */}
        {currentScreen !== AppScreen.WELCOME && <SupportChat />}
      </div>
    </div>
  );
};

export default App;