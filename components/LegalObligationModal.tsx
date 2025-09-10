import React, { useState, useEffect } from 'react';
import { XMarkIcon, ScaleIcon } from './icons/Icons';

interface LegalObligationModalProps {
  isVisible: boolean;
  onClose: () => void;
}

const LegalObligationModal: React.FC<LegalObligationModalProps> = ({ isVisible, onClose }) => {
  const [animationClass, setAnimationClass] = useState('');

  useEffect(() => {
    if (isVisible) {
      document.body.style.overflow = 'hidden';
      setAnimationClass('modal-enter-active');
    } else {
      document.body.style.overflow = '';
      setAnimationClass('modal-exit-active');
    }
    return () => { document.body.style.overflow = ''; };
  }, [isVisible]);

  return (
    <div className={`fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 modal-enter ${animationClass}`} role="dialog" aria-modal="true">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm modal-backdrop" onClick={onClose}></div>
      
      <div className="relative glassmorphism w-full sm:max-w-2xl rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col modal-content max-h-[90vh]">
        <div className="flex-shrink-0 flex items-center justify-between p-4 sm:p-5 border-b border-white/10">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-white/10">
              <ScaleIcon className="h-6 w-6 accent-gradient-text" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Yuridik Majburiyatlar Haqida Ma'lumot</h2>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-full text-gray-400 hover:bg-white/10 hover:text-white transition-colors">
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-grow p-6 space-y-4 overflow-y-auto text-gray-300 text-sm">
            <p className="font-semibold text-white">
                "Qarzdorlik Platformasi" orqali qarz shartnomasini tuzishga rozilik bildirish orqali, siz quyidagi yuridik majburiyatlarni to'liq tushungan holda qabul qilgan hisoblanasiz:
            </p>

            <div className="space-y-3">
                <h3 className="font-bold text-cyan-400 text-base">1. Elektron Shartnomaning Yuridik Kuchi</h3>
                <p>
                    O'zbekiston Respublikasi Fuqarolik Kodeksining 366-moddasiga ("Oferta") va 370-moddasiga ("Aksept") asosan, platformada qarz oluvchi tomonidan taklif yaratilishi (oferta) va qarz beruvchi tomonidan uni tasdiqlanishi (aksept) yozma shakldagi shartnoma bilan bir xil yuridik kuchga ega bo'lgan bitim hisoblanadi. Sizning platformadagi harakatlaringiz (masalan, "Tasdiqlash" tugmasini bosish) oddiy yozma imzoyingizga tenglashtiriladi.
                </p>

                <h3 className="font-bold text-cyan-400 text-base">2. Tomonlarning Majburiyatlari</h3>
                <ul className="list-disc list-inside space-y-1 pl-2">
                    <li><strong>Qarz oluvchi:</strong> Olingan qarz summasini shartnomada ko'rsatilgan muddatda va to'liq hajmda qaytarish majburiyatini oladi.</li>
                    <li><strong>Qarz beruvchi:</strong> Shartnoma tasdiqlangandan so'ng, qarz summasini qarz oluvchiga o'zaro kelishilgan holda taqdim etish majburiyatini oladi (platforma pul o'tkazmalarida ishtirok etmaydi).</li>
                </ul>
                
                <h3 className="font-bold text-cyan-400 text-base">3. Majburiyatlarni Bajarmaslik Oqibatlari</h3>
                <p>
                    Qarz oluvchi qarzni o'z vaqtida qaytarmasa, qarz beruvchi O'zbekiston Respublikasi qonunchiligiga muvofiq o'z huquqlarini himoya qilish uchun sudga murojaat qilishga haqli. Sud qarori asosida qarz summasi majburiy ijro harakatlari orqali undirilishi mumkin. Platformada yaratilgan elektron shartnoma, tilxat va boshqa dalillar sudda asosiy isbot sifatida qabul qilinadi.
                </p>

                <h3 className="font-bold text-cyan-400 text-base">4. Platformaning Rolini Tushunish</h3>
                <p>
                    "Qarzdorlik Platformasi" faqatgina tomonlar o'rtasida shartnoma tuzish uchun texnik vositachi (vositachi) hisoblanadi. Platforma moliyaviy operatsiyalarni amalga oshirmaydi, qarzning qaytarilishini kafolatlamaydi va tomonlar o'rtasidagi nizolar uchun javobgar emas. Barcha moliyaviy munosabatlar va ularning oqibatlari to'liq tomonlarning o'z mas'uliyatida.
                </p>

                <h3 className="font-bold text-cyan-400 text-base">5. Shaxsiy Ma'lumotlar va Rozilik</h3>
                <p>
                   Shartnomani tasdiqlash orqali siz o'zingizning shaxsingizni (MyID orqali) tasdiqlaysiz, bitim tuzishga to'liq layoqatli ekanligingizni va o'z xohishingiz bilan, hech qanday majburlovsiz harakat qilayotganingizni tan olasiz.
                </p>
            </div>

            <p className="mt-4 pt-4 border-t border-white/10 font-semibold text-amber-300">
                <strong>Diqqat!</strong> Ushbu shartlarni qabul qilishdan oldin ularni diqqat bilan o'qib chiqing. Agar sizda biron bir shubha yoki savol bo'lsa, professional yurist bilan maslahatlashing.
            </p>
        </div>

        <div className="flex-shrink-0 p-4 sm:p-5 border-t border-white/10 bg-black/10 sm:rounded-b-2xl">
            <button
                type="button"
                onClick={onClose}
                className="w-full flex justify-center items-center py-3 px-4 rounded-lg shadow-lg text-sm font-semibold text-white accent-gradient-bg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#1a2035] focus:ring-cyan-400"
            >
                Tushunarli
            </button>
        </div>
      </div>
    </div>
  );
};

export default LegalObligationModal;