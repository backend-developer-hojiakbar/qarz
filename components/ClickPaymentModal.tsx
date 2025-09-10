import React, { useState, useEffect } from 'react';
import { XMarkIcon, ClickLogoIcon, CheckCircleIcon } from './icons/Icons';

interface ClickPaymentModalProps {
  isVisible: boolean;
  onClose: () => void;
  onPaymentSuccess: () => void;
  amount: number;
  serviceName: string;
  purpose: string;
}

type PaymentStatus = 'idle' | 'processing' | 'success';

const ClickPaymentModal: React.FC<ClickPaymentModalProps> = ({ isVisible, onClose, onPaymentSuccess, amount, serviceName, purpose }) => {
  const [animationClass, setAnimationClass] = useState('');
  const [status, setStatus] = useState<PaymentStatus>('idle');

  useEffect(() => {
    if (isVisible) {
      document.body.style.overflow = 'hidden';
      setAnimationClass('modal-enter-active');
      setStatus('idle'); // Reset status when modal opens
    } else {
      document.body.style.overflow = '';
      setAnimationClass('modal-exit-active');
    }
    return () => { document.body.style.overflow = ''; };
  }, [isVisible]);

  const handlePayment = () => {
    setStatus('processing');
    setTimeout(() => {
      setStatus('success');
      setTimeout(() => {
        onPaymentSuccess();
        // The modal will be closed by the parent component after success
      }, 1500); // Wait 1.5s on success message before calling success logic
    }, 2000); // Simulate 2s processing time
  };

  const handleClose = () => {
    if (status === 'idle') {
        onClose();
    }
  }

  const renderContent = () => {
    switch (status) {
      case 'processing':
        return (
          <div className="text-center p-8 flex flex-col items-center justify-center h-52">
            <svg className="animate-spin h-12 w-12 text-white mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <h2 className="text-xl font-bold text-white">To'lov amalga oshirilmoqda...</h2>
            <p className="text-gray-300 text-sm mt-2">Iltimos, kutib turing.</p>
          </div>
        );
      case 'success':
        return (
          <div className="text-center p-8 flex flex-col items-center justify-center h-52">
            <CheckCircleIcon className="w-16 h-16 text-green-400 mb-4" />
            <h2 className="text-xl font-bold text-white">To'lov muvaffaqiyatli!</h2>
            <p className="text-gray-300 text-sm mt-2">So'rovingiz tizimga yuborilmoqda...</p>
          </div>
        );
      case 'idle':
      default:
        return (
          <>
            <div className="p-6 space-y-4">
              <div className="text-center">
                <p className="text-sm text-gray-400">{serviceName}</p>
                <p className="text-3xl font-bold text-white tracking-tight">{amount.toLocaleString('uz-UZ')} so'm</p>
              </div>
              <div className="bg-white/5 rounded-lg p-3 text-sm">
                <div className="flex justify-between py-2 border-b border-white/10">
                  <span className="text-gray-400">Xizmat:</span>
                  <span className="font-semibold text-white text-right">{serviceName}</span>
                </div>
                <div className="flex justify-between pt-2">
                  <span className="text-gray-400">Maqsad:</span>
                  <span className="font-semibold text-white text-right">{purpose}</span>
                </div>
              </div>
            </div>
            <div className="flex-shrink-0 p-4 sm:p-5 border-t border-white/10 bg-black/10 sm:rounded-b-2xl">
              <button
                type="button"
                onClick={handlePayment}
                className="w-full flex justify-center items-center py-3 px-4 rounded-lg shadow-lg text-sm font-semibold text-white bg-gradient-to-r from-[#38A5E6] to-[#5438E6] hover:opacity-90 transition-opacity"
              >
                To'lash
              </button>
            </div>
          </>
        );
    }
  };

  return (
    <div className={`fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 modal-enter ${animationClass}`} role="dialog" aria-modal="true">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm modal-backdrop" onClick={handleClose}></div>
      
      <div className="relative glassmorphism w-full sm:max-w-sm rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col modal-content">
        <div className="flex-shrink-0 flex items-center justify-between p-4 sm:p-5 border-b border-white/10">
          <div className="flex items-center space-x-3">
            <div className="p-1 rounded-md bg-white flex items-center justify-center">
              <ClickLogoIcon className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Click.uz</h2>
            </div>
          </div>
          <button onClick={handleClose} className="p-2 rounded-full text-gray-400 hover:bg-white/10 hover:text-white transition-colors">
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>
        
        {renderContent()}
      </div>
    </div>
  );
};

export default ClickPaymentModal;
