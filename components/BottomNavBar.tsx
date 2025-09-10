import React from 'react';
import { type View } from '../MainApp';
import { HomeIcon, PlusCircleIcon, ScaleIcon, UserCircleIcon, Squares2X2Icon } from './icons/Icons';
import { useLanguage } from '../contexts/LanguageContext';

interface BottomNavBarProps {
  activeView: View;
  onNavigate: (view: View) => void;
}

const NavItem: React.FC<{
  label: string;
  view: View;
  activeView: View;
  icon: React.ReactNode;
  onNavigate: (view: View) => void;
}> = ({ label, view, activeView, icon, onNavigate }) => {
  const isActive = activeView === view;
  const activeClass = 'text-white';
  const inactiveClass = 'text-gray-400 group-hover:text-white';

  return (
    <button
      onClick={() => onNavigate(view)}
      className="flex flex-col items-center justify-center gap-1 text-xs font-semibold w-20 p-2 rounded-lg transition-all duration-200 group focus:outline-none"
      aria-current={isActive ? 'page' : undefined}
    >
      <div className={`transition-colors duration-200 ${isActive ? activeClass : inactiveClass}`}>
        {icon}
      </div>
      <span className={`transition-colors duration-200 ${isActive ? 'font-bold text-white' : 'font-medium text-gray-400 group-hover:text-white'}`}>
        {label}
      </span>
    </button>
  );
};

const BottomNavBar: React.FC<BottomNavBarProps> = ({ activeView, onNavigate }) => {
  const { t } = useLanguage();
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 h-20">
      <div className="absolute inset-0 glassmorphism border-t border-white/10"></div>
      <div className="relative container mx-auto h-full px-2">
        <div className="flex justify-between items-center h-full">
          <NavItem
            label={t('navHome')}
            view="dashboard"
            activeView={activeView}
            icon={<HomeIcon className="w-6 h-6" />}
            onNavigate={onNavigate}
          />
          <NavItem
            label={t('navLawyers')}
            view="lawyers"
            activeView={activeView}
            icon={<ScaleIcon className="w-6 h-6" />}
            onNavigate={onNavigate}
          />
          
          {/* Central Floating Action Button */}
          <div className="w-20 flex justify-center">
             <button
              onClick={() => onNavigate('request')}
              className="w-16 h-16 rounded-full accent-gradient-bg text-white shadow-2xl shadow-cyan-500/30 flex items-center justify-center transition-transform duration-300 hover:scale-110 focus:outline-none focus:ring-4 focus:ring-cyan-400/50 absolute -top-5"
              aria-label={t('newLoanRequestTitle')}
            >
              <PlusCircleIcon className="w-9 h-9" />
            </button>
          </div>

          <NavItem
            label={t('navProjects')}
            view="projects"
            activeView={activeView}
            icon={<Squares2X2Icon className="w-6 h-6" />}
            onNavigate={onNavigate}
          />
          <NavItem
            label={t('navProfile')}
            view="profile"
            activeView={activeView}
            icon={<UserCircleIcon className="w-6 h-6" />}
            onNavigate={onNavigate}
          />
        </div>
      </div>
    </nav>
  );
};

export default BottomNavBar;