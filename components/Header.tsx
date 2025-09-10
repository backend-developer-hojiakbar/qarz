import React, { useState, useRef, useEffect } from 'react';
import { type User } from '../types';
import { BriefcaseIcon, UserCircleIcon } from './icons/Icons';
import { useLanguage, languageOptions, Language } from '../contexts/LanguageContext';

interface HeaderProps {
  user: User;
  onLogout: () => void;
  onNavigateToProfile: () => void;
}

const Header: React.FC<HeaderProps> = ({ user, onLogout, onNavigateToProfile }) => {
  const { language, setLanguage, t } = useLanguage();
  const [isLangDropdownOpen, setLangDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setLangDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <header className="sticky top-0 z-30 glassmorphism shadow-lg">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-white/10">
                <BriefcaseIcon className="h-7 w-7 accent-gradient-text" />
            </div>
            <h1 className="text-lg sm:text-xl font-bold text-white tracking-tight">{t('platformTitle')}</h1>
          </div>

          <div className="flex items-center space-x-2 sm:space-x-4">
            <div ref={dropdownRef} className="relative">
              <button
                onClick={() => setLangDropdownOpen(!isLangDropdownOpen)}
                className="text-white bg-white/10 hover:bg-white/20 px-3 py-2 rounded-lg text-sm font-semibold flex items-center space-x-2 transition-colors"
                aria-haspopup="true"
                aria-expanded={isLangDropdownOpen}
              >
                <span>{languageOptions[language]}</span>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={`w-4 h-4 transition-transform ${isLangDropdownOpen ? 'rotate-180' : ''}`}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
                </svg>
              </button>
              {isLangDropdownOpen && (
                <div className="absolute top-full right-0 mt-2 w-40 glassmorphism rounded-lg shadow-2xl py-1 z-40 fade-in-up" style={{ animationDuration: '200ms' }} role="menu">
                  {(Object.keys(languageOptions) as Language[]).map((langKey) => (
                    <button
                      key={langKey}
                      onClick={() => {
                        setLanguage(langKey);
                        setLangDropdownOpen(false);
                      }}
                      className={`w-full text-left px-4 py-2 text-sm transition-colors ${language === langKey ? 'font-bold text-cyan-400 bg-white/10' : 'text-gray-200 hover:bg-white/10'}`}
                      role="menuitem"
                    >
                      {languageOptions[langKey]}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button 
                onClick={onNavigateToProfile}
                className="flex items-center space-x-3 p-2 rounded-lg hover:bg-white/10 transition-colors group"
                title={t('myProfile')}
            >
                <div className="w-11 h-11 rounded-full bg-white/10 flex items-center justify-center">
                    <UserCircleIcon className="h-7 w-7 text-gray-300" />
                </div>
                <div className="hidden sm:block text-left">
                  <p className="font-semibold text-white">{user.name}</p>
                  <p className="text-xs text-gray-400 group-hover:text-cyan-400 transition-colors">{t('viewProfile')}</p>
                </div>
            </button>
            <button 
                onClick={onLogout} 
                className="text-gray-400 hover:text-white hover:bg-white/10 p-2 rounded-full transition-colors"
                title={t('logout')}
            >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9" />
                </svg>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;