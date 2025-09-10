import React, { useState } from 'react';
import { type User } from '../types';
import { BriefcaseIcon, KeyIcon, UserCircleIcon, UserShieldIcon } from './icons/Icons';
import { useLanguage } from '../contexts/LanguageContext';

interface LoginProps {
    users: User[];
    onLogin: (user: User) => void;
    onNavigateToRegister: () => void;
    onNavigateToMyIdLogin: () => void;
}

const Login: React.FC<LoginProps> = ({ users, onLogin, onNavigateToRegister, onNavigateToMyIdLogin }) => {
    const [userId, setUserId] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { t } = useLanguage();

    const handleLoginAttempt = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        const idNum = parseInt(userId, 10);
        if (isNaN(idNum) || !userId) {
            setError(t('loginErrorId'));
            return;
        }

        const user = users.find(u => u.id === idNum);
        if (user && user.password === password) {
            onLogin(user);
        } else {
            setError(t('loginErrorCredentials'));
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 md:p-8">
            <div className="text-center mb-6 sm:mb-10">
                <div className="inline-flex items-center justify-center p-3 sm:p-4 rounded-2xl bg-white/10 mb-4">
                    <BriefcaseIcon className="h-10 w-10 sm:h-12 sm:w-12 accent-gradient-text" />
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">{t('loginTitle')}</h1>
                <p className="mt-3 text-sm sm:text-base text-gray-300 max-w-md mx-auto">
                    {t('loginSubtitle')}
                </p>
            </div>
            
            <div className="w-full max-w-sm">
                <div className="glassmorphism p-6 sm:p-8 rounded-2xl shadow-2xl transition-all duration-500 fade-in">
                    <form onSubmit={handleLoginAttempt} className="space-y-5">
                        <div>
                            <label htmlFor="userid" className="sr-only">{t('userIdPlaceholder')}</label>
                             <div className="relative">
                                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                    <UserCircleIcon className="h-5 w-5 text-gray-400" />
                                </div>
                                <input
                                    id="userid"
                                    type="text"
                                    value={userId}
                                    onChange={(e) => setUserId(e.target.value)}
                                    placeholder={t('userIdPlaceholder')}
                                    autoFocus
                                    className="block w-full rounded-md border-0 bg-white/5 py-3 pl-10 text-white ring-1 ring-inset ring-white/10 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-cyan-500 sm:text-sm transition-all"
                                />
                            </div>
                        </div>
                        <div>
                           <label htmlFor="password-login" className="sr-only">{t('passwordPlaceholder')}</label>
                           <div className="relative">
                               <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                   <KeyIcon className="h-5 w-5 text-gray-400" />
                               </div>
                               <input
                                   id="password-login"
                                   type="password"
                                   value={password}
                                   onChange={(e) => setPassword(e.target.value)}
                                   placeholder={t('passwordPlaceholder')}
                                   className="block w-full rounded-md border-0 bg-white/5 py-3 pl-10 text-white ring-1 ring-inset ring-white/10 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-cyan-500 sm:text-sm transition-all"
                               />
                           </div>
                        </div>
                        {error && <p className="text-red-400 text-sm text-center">{error}</p>}
                        <button
                            type="submit"
                            className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-lg text-sm font-semibold text-white accent-gradient-bg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#1a2035] focus:ring-[#00f2fe] transition-all"
                        >
                            {t('loginButton')}
                        </button>
                    </form>

                     <div className="relative my-6">
                        <div className="absolute inset-0 flex items-center" aria-hidden="true">
                            <div className="w-full border-t border-white/20" />
                        </div>
                        <div className="relative flex justify-center text-sm">
                            <span className="bg-[#1a2035] px-2 text-gray-400">{t('orSeparator')}</span>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onNavigateToMyIdLogin}
                        className="w-full flex justify-center items-center py-3 px-4 border border-white/20 rounded-lg shadow-lg text-sm font-semibold text-white bg-white/10 hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#1a2035] focus:ring-cyan-400 transition-all"
                    >
                        <UserShieldIcon className="w-5 h-5 mr-2 text-cyan-400" />
                        {t('myIdLoginButton')}
                    </button>


                    <p className="mt-8 text-center text-sm text-gray-400">
                        {t('noAccount')}{' '}
                        <button onClick={onNavigateToRegister} className="font-semibold text-cyan-400 hover:text-cyan-300">
                            {t('registerHere')}
                        </button>
                    </p>
                </div>
            </div>
             <footer className="mt-12 text-center text-gray-500 text-sm">
                <p>{t('footerCopyright')}</p>
                <p>{t('footerCreator')} <a href="https://cdcgroup.uz" target="_blank" rel="noopener noreferrer" className="font-semibold text-cyan-500 hover:text-cyan-400 transition-colors">CDCGroup</a></p>
             </footer>
        </div>
    );
};

export default Login;