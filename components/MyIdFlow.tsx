import React, { useState, useEffect, useRef } from 'react';
import { type MyIdProfile, type User } from '../types';
import { ArrowLeftIcon, UserShieldIcon, ExclamationTriangleIcon } from './icons/Icons';
import { MOCK_MYID_PROFILE } from '../mockData';

interface MyIdFlowProps {
    mode: 'login' | 'register';
    onRegisterSuccess: (profile: MyIdProfile) => void;
    onLoginSuccess: (profile: MyIdProfile) => User | null;
    onBack: () => void;
}

type Step = 'dataInput' | 'photoCapture' | 'processing' | 'error';
type IframeStatus = {
    message: string;
};

const MyIdFlow: React.FC<MyIdFlowProps> = ({ mode, onRegisterSuccess, onLoginSuccess, onBack }) => {
    const [step, setStep] = useState<Step>('dataInput');
    const [passData, setPassData] = useState('');
    const [birthDate, setBirthDate] = useState('');
    const [agreed, setAgreed] = useState(false);
    const [formError, setFormError] = useState('');
    const [errorMsg, setErrorMsg] = useState('');
    const [iframeStatus, setIframeStatus] = useState<IframeStatus | null>(null);
    const iframeRef = useRef<HTMLIFrameElement>(null);

    useEffect(() => {
        if (step !== 'photoCapture') return;

        const handleIframeMessage = (event: MessageEvent) => {
            const { cmd, status_message, photo_from_camera } = event.data;

            if (cmd === -1) { // Ready
                setIframeStatus({ message: 'Kamera tayyor, yuzingizni ramkaga joylashtiring.' });
                iframeRef.current?.contentWindow?.postMessage({ cmd: 'open', config: { locale: 'uz' } }, '*');
            } else if (cmd === 0) { // Status message
                setIframeStatus({ message: status_message });
            } else if (cmd === 1) { // Camera error
                setStep('error');
                setErrorMsg(`Kamera xatoligi: ${status_message}. Qaytadan urinib ko'ring.`);
            } else if (cmd === 2) { // Success
                setIframeStatus({ message: 'Rasm muvaffaqiyatli olindi!' });
                handleVerification(photo_from_camera);
            }
        };

        window.addEventListener('message', handleIframeMessage);

        return () => {
            window.removeEventListener('message', handleIframeMessage);
        };
    }, [step]);

    const handleDataSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setFormError('');
        if (!passData.match(/^[A-Z]{2}\d{7}$/i)) {
            setFormError("Pasport seriyasi va raqami noto'g'ri formatda (masalan, AC1234567).");
            return;
        }
        if (!birthDate) {
            setFormError("Tug'ilgan sanani kiriting.");
            return;
        }
        if (!agreed) {
            setFormError("Shaxsiy ma'lumotlarni qayta ishlashga rozilik berishingiz kerak.");
            return;
        }
        setStep('photoCapture');
    };
    
    const handleVerification = (photoBase64: string) => {
        setStep('processing');
        setTimeout(() => {
            if (passData.toUpperCase() === 'AC9999999') {
                 setStep('error');
                 setErrorMsg("Ushbu pasport ma'lumotlari bo'yicha foydalanuvchi topilmadi (simulyatsiya xatoligi).");
            } else {
                 if (mode === 'register') {
                    onRegisterSuccess(MOCK_MYID_PROFILE);
                 } else { 
                    const userFound = onLoginSuccess(MOCK_MYID_PROFILE);
                    if (!userFound) {
                        setStep('error');
                        setErrorMsg("Ushbu MyID profili bilan ro'yxatdan o'tgan hisob topilmadi. Iltimos, avval ro'yxatdan o'ting.");
                    }
                 }
            }
        }, 3000);
    };

    const formTitle = mode === 'register' ? "Ma'lumotlarni Kiriting" : "Identifikatsiya";

    const renderContent = () => {
        switch (step) {
            case 'dataInput':
                return (
                    <form onSubmit={handleDataSubmit} className="space-y-5">
                        <h2 className="text-lg sm:text-xl font-bold text-white text-center">{formTitle}</h2>
                        <div>
                            <label htmlFor="passData" className="block text-sm font-medium text-gray-300 mb-1">
                                Pasport seriyasi va raqami
                            </label>
                            <input type="text" id="passData" value={passData} onChange={(e) => setPassData(e.target.value.toUpperCase())}
                                className="mt-1 block w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#1a2035] focus:ring-[#00f2fe] sm:text-sm transition-all"
                                placeholder="AC1234567" required autoFocus />
                        </div>
                        <div>
                            <label htmlFor="birthDate" className="block text-sm font-medium text-gray-300 mb-1">
                                Tug'ilgan sana
                            </label>
                            <input type="date" id="birthDate" value={birthDate} onChange={(e) => setBirthDate(e.target.value)}
                                className="mt-1 block w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#1a2035] focus:ring-[#00f2fe] sm:text-sm transition-all"
                                required />
                        </div>
                         <div className="relative flex items-start">
                            <div className="flex h-6 items-center">
                                <input id="agreed" type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)}
                                    className="h-4 w-4 rounded border-gray-300 bg-white/10 text-cyan-500 focus:ring-cyan-500" />
                            </div>
                            <div className="ml-3 text-sm leading-6">
                                <label htmlFor="agreed" className="font-medium text-gray-300">
                                    Men <a href="#" className="text-cyan-400 hover:underline">shaxsiy ma'lumotlarimni qayta ishlashga</a> rozilik bildiraman.
                                </label>
                            </div>
                        </div>
                        {formError && <p className="text-red-400 text-sm text-center">{formError}</p>}
                        <button type="submit"
                            className="w-full flex justify-center items-center py-3 px-4 rounded-lg shadow-lg text-sm font-semibold text-white accent-gradient-bg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#1a2035] focus:ring-[#00f2fe] transition-all disabled:opacity-50"
                            disabled={!passData || !birthDate || !agreed}>
                            Davom etish
                        </button>
                    </form>
                );
            case 'photoCapture':
                 return (
                    <div className="text-center">
                        <h2 className="text-xl font-bold text-white mb-2">Yuzni Skanerlash</h2>
                        <p className="text-gray-300 text-sm mb-4">Iltimos, yuzingizni belgilangan doira ichida to'g'ri ushlang va ko'rsatmalarga amal qiling.</p>
                        <div className="w-full aspect-[3/4] max-h-[60vh] rounded-xl overflow-hidden bg-black border-2 border-white/10 mx-auto max-w-sm">
                           <iframe
                                ref={iframeRef}
                                src="https://docs.myid.uz/iframe"
                                allow="camera;fullscreen"
                                title="MyID Camera Capture"
                                className="w-full h-full border-0"
                            ></iframe>
                        </div>
                        <div className="mt-4 h-6 text-center text-sm font-semibold text-cyan-300">
                           {iframeStatus?.message}
                        </div>
                    </div>
                );
            case 'processing':
                return (
                    <div className="text-center p-8 flex flex-col items-center justify-center">
                         <svg className="animate-spin h-12 w-12 text-white mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <h2 className="text-xl font-bold text-white">Tekshirilmoqda...</h2>
                        <p className="text-gray-300 text-sm mt-2">Ma'lumotlaringiz MyID tizimi orqali tekshirilmoqda. Iltimos, biroz kuting.</p>
                    </div>
                );
            case 'error':
                 return (
                    <div className="text-center p-8 flex flex-col items-center justify-center">
                        <ExclamationTriangleIcon className="w-12 h-12 text-red-400 mb-4" />
                        <h2 className="text-xl font-bold text-white">Xatolik yuz berdi</h2>
                        <p className="text-gray-300 text-sm mt-2 max-w-xs">{errorMsg}</p>
                        <button onClick={() => { setStep('dataInput'); setFormError(''); }}
                            className="mt-6 w-full flex justify-center items-center py-3 px-4 rounded-lg shadow-lg text-sm font-semibold text-white accent-gradient-bg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#1a2035] focus:ring-[#00f2fe] transition-all">
                            Qayta urinib ko'rish
                        </button>
                    </div>
                );
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 md:p-8">
             <div className="w-full max-w-sm sm:max-w-md">
                 <div className="glassmorphism p-6 sm:p-8 rounded-2xl shadow-2xl fade-in relative">
                    {step !== 'processing' && (
                        <button onClick={onBack} className="absolute top-4 left-4 p-2 rounded-full text-gray-400 hover:bg-white/10 hover:text-white transition-colors">
                            <ArrowLeftIcon className="w-6 h-6" />
                        </button>
                    )}
                    <div className="flex justify-center items-center mb-6 pt-8">
                         <UserShieldIcon className="w-10 h-10 text-cyan-400" />
                    </div>
                    {renderContent()}
                 </div>
             </div>
        </div>
    );
};

export default MyIdFlow;