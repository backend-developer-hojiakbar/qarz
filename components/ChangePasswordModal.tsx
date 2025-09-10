import React, { useState, useEffect } from 'react';
import { type User } from '../types';
import { XMarkIcon, KeyIcon, CheckCircleIcon, ExclamationTriangleIcon } from './icons/Icons';

interface ChangePasswordModalProps {
  isVisible: boolean;
  onClose: () => void;
  currentUser: User;
  onUpdatePassword: (password: string) => boolean;
}

const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({ isVisible, onClose, currentUser, onUpdatePassword }) => {
  const [animationClass, setAnimationClass] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isVisible) {
      document.body.style.overflow = 'hidden';
      setAnimationClass('modal-enter-active');
    } else {
      document.body.style.overflow = '';
      setAnimationClass('modal-exit-active');
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isVisible]);

  const resetState = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setError('');
    setSuccess('');
    setIsSubmitting(false);
  };
  
  const handleClose = () => {
    resetState();
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    if (currentPassword !== currentUser.password) {
      setError("Joriy parol noto'g'ri.");
      return;
    }
    if (newPassword.length < 6) {
      setError("Yangi parol kamida 6 belgidan iborat bo'lishi kerak.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Yangi parollar mos kelmadi.");
      return;
    }
    if (newPassword === currentPassword) {
      setError("Yangi parol joriy paroldan farqli bo'lishi kerak.");
      return;
    }

    setIsSubmitting(true);
    // This simulates an async API call
    setTimeout(() => {
      const result = onUpdatePassword(newPassword);
      if (result) {
        setSuccess("Parol muvaffaqiyatli o'zgartirildi!");
        setTimeout(() => {
          handleClose();
        }, 2000);
      } else {
        setError("Parolni o'zgartirishda xatolik yuz berdi. Iltimos, qaytadan urinib ko'ring.");
        setIsSubmitting(false);
      }
    }, 1000);
  };

  return (
    <div className={`fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 modal-enter ${animationClass}`} aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm modal-backdrop" onClick={handleClose}></div>
      
      <div className="relative glassmorphism w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col modal-content">
        <div className="flex-shrink-0 flex items-center justify-between p-4 sm:p-5 border-b border-white/10">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-white/10">
              <KeyIcon className="h-6 w-6 accent-gradient-text" />
            </div>
            <div>
              <h2 id="modal-title" className="text-xl font-bold text-white">Parolni o'zgartirish</h2>
            </div>
          </div>
          <button onClick={handleClose} className="p-2 rounded-full text-gray-400 hover:bg-white/10 hover:text-white transition-colors">
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit}>
            <div className="p-6 space-y-4">
                <div>
                    <label htmlFor="current-password" className="block text-sm font-medium text-gray-300 mb-1">Joriy parol</label>
                    <input type="password" id="current-password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)}
                        className="block w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#1a2035] focus:ring-cyan-400 sm:text-sm transition-all"
                        required autoFocus />
                </div>
                 <div>
                    <label htmlFor="new-password" className="block text-sm font-medium text-gray-300 mb-1">Yangi parol</label>
                    <input type="password" id="new-password" value={newPassword} onChange={e => setNewPassword(e.target.value)}
                        className="block w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#1a2035] focus:ring-cyan-400 sm:text-sm transition-all"
                        required />
                </div>
                 <div>
                    <label htmlFor="confirm-password" className="block text-sm font-medium text-gray-300 mb-1">Yangi parolni tasdiqlang</label>
                    <input type="password" id="confirm-password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)}
                        className="block w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#1a2035] focus:ring-cyan-400 sm:text-sm transition-all"
                        required />
                </div>
                
                {error && (
                    <div className="bg-red-500/10 border border-red-500/20 text-red-300 text-sm rounded-lg p-3 flex items-start space-x-3">
                        <ExclamationTriangleIcon className="w-5 h-5 flex-shrink-0 mt-0.5" />
                        <span>{error}</span>
                    </div>
                )}
                {success && (
                    <div className="bg-green-500/10 border border-green-500/20 text-green-300 text-sm rounded-lg p-3 flex items-start space-x-3">
                        <CheckCircleIcon className="w-5 h-5 flex-shrink-0 mt-0.5" />
                        <span>{success}</span>
                    </div>
                )}
            </div>
            <div className="flex-shrink-0 p-4 sm:p-5 border-t border-white/10 bg-black/10 sm:rounded-b-2xl">
                <button type="submit" disabled={isSubmitting || !!success}
                    className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-lg text-sm font-semibold text-white accent-gradient-bg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#1a2035] focus:ring-cyan-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                    {isSubmitting ? (
                        <>
                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Saqlanmoqda...
                        </>
                    ) : 'Parolni saqlash'}
                </button>
            </div>
        </form>
      </div>
    </div>
  );
};

export default ChangePasswordModal;