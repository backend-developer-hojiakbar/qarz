import React, { useState } from 'react';
import MyIdFlow from './MyIdFlow';
import { BriefcaseIcon, UserShieldIcon } from './icons/Icons';
import { type MyIdProfile } from '../types';

interface RegisterProps {
    onRegister: (profile: MyIdProfile) => void;
    onNavigateToLogin: () => void;
}

const Register: React.FC<RegisterProps> = ({ onRegister, onNavigateToLogin }) => {
    const [isMyIdFlowActive, setIsMyIdFlowActive] = useState(false);

    if (isMyIdFlowActive) {
        return <MyIdFlow 
            mode="register"
            onRegisterSuccess={onRegister} 
            onLoginSuccess={() => null}
            onBack={() => setIsMyIdFlowActive(false)} 
        />;
    }

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 md:p-8">
            <div className="text-center mb-6 sm:mb-10">
                <div className="inline-flex items-center justify-center p-3 sm:p-4 rounded-2xl bg-white/10 mb-4">
                    <BriefcaseIcon className="h-10 w-10 sm:h-12 sm:w-12 accent-gradient-text" />
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Hisob Yaratish</h1>
                <p className="mt-3 text-sm sm:text-base text-gray-300 max-w-md mx-auto">
                    Platformamizda xavfsizlik va ishonchni ta'minlash uchun ro'yxatdan o'tish MyID tizimi orqali amalga oshiriladi.
                </p>
            </div>
            
            <div className="w-full max-w-sm">
                <div className="glassmorphism p-6 sm:p-8 rounded-2xl shadow-2xl transition-all duration-500 fade-in text-center">
                    <UserShieldIcon className="w-14 h-14 sm:w-16 sm:h-16 mx-auto text-cyan-400 mb-4" />
                    <h2 className="text-xl sm:text-2xl font-bold text-white mb-2">MyID orqali identifikatsiya</h2>
                    <p className="text-gray-300 text-sm mb-6">
                        Shaxsingizni tasdiqlash uchun pasport ma'lumotlaringiz va yuzingizni skanerlash talab qilinadi. Bu jarayon xavfsiz va bir necha daqiqa vaqt oladi.
                    </p>
                    <button
                        onClick={() => setIsMyIdFlowActive(true)}
                        className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-lg text-sm font-semibold text-white accent-gradient-bg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#1a2035] focus:ring-[#00f2fe] transition-all"
                    >
                        Ro'yxatdan o'tishni boshlash
                    </button>
                    <p className="mt-8 text-center text-sm text-gray-400">
                        Hisobingiz bormi?{' '}
                        <button onClick={onNavigateToLogin} className="font-semibold text-cyan-400 hover:text-cyan-300">
                            Kirish
                        </button>
                    </p>
                </div>
            </div>
             <footer className="mt-12 text-center text-gray-500 text-sm">
                <p>© 2025 Barcha huquqlar himoyalangan.</p>
                <p>Yaratuvchi: <a href="https://cdcgroup.uz" target="_blank" rel="noopener noreferrer" className="font-semibold text-cyan-500 hover:text-cyan-400 transition-colors">CDCGroup</a></p>
            </footer>
        </div>
    );
};

export default Register;