import React, { useState, useEffect } from 'react';
import { type Loan, type User } from '../types';
import { XMarkIcon, DocumentTextIcon, SparklesIcon } from './icons/Icons';
import { GoogleGenAI } from "@google/genai";

interface LegalDocumentGeneratorModalProps {
  isVisible: boolean;
  onClose: () => void;
  overdueLoans: Loan[];
  currentUser: User;
}

const LegalDocumentGeneratorModal: React.FC<LegalDocumentGeneratorModalProps> = ({ isVisible, onClose, overdueLoans, currentUser }) => {
  const [animationClass, setAnimationClass] = useState('');
  const [selectedLoanId, setSelectedLoanId] = useState<string>('');
  const [generatedText, setGeneratedText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isVisible) {
      document.body.style.overflow = 'hidden';
      setAnimationClass('modal-enter-active');
      if (overdueLoans.length > 0) {
        setSelectedLoanId(overdueLoans[0].id.toString());
      }
    } else {
      document.body.style.overflow = '';
      setAnimationClass('modal-exit-active');
    }
    return () => { document.body.style.overflow = ''; };
  }, [isVisible, overdueLoans]);

  const handleGenerate = async () => {
    const selectedLoan = overdueLoans.find(l => l.id.toString() === selectedLoanId);
    if (!selectedLoan || !selectedLoan.lender) return;
    
    setIsLoading(true);
    setError('');
    setGeneratedText('');

    const prompt = `
    DA'VO ARIZASI UCHUN MA'LUMOTLAR:

    DA'VOGAR (Qarz beruvchi):
    - Ism-sharifi: ${selectedLoan.lender.name}
    - Yashash manzili: (Manzilni taxminiy kiriting, masalan, Toshkent sh., Chilonzor tumani)
    - Pasport: ${selectedLoan.lender.passData || 'N/A'}, PINFL: ${selectedLoan.lender.pinfl || 'N/A'}
    - Telefon: (Telefon raqamni taxminiy kiriting, masalan, +998 90 123 45 67)

    JAVOBGAR (Qarz oluvchi):
    - Ism-sharifi: ${selectedLoan.borrower.name}
    - Yashash manzili: (Manzilni taxminiy kiriting, masalan, Toshkent sh., Yunusobod tumani)
    - Pasport: ${selectedLoan.borrower.passData || 'N/A'}, PINFL: ${selectedLoan.borrower.pinfl || 'N/A'}

    QARZ SHARTNOMASI MA'LUMOTLARI:
    - Platformadagi shartnoma raqami: #${selectedLoan.id}
    - Qarz berilgan sana: ${selectedLoan.fundingDate ? new Date(selectedLoan.fundingDate).toLocaleDateString('uz-UZ') : 'Noma\'lum'}
    - Qarz miqdori: ${selectedLoan.amount.toLocaleString('uz-UZ')} so'm
    - Qaytarishning oxirgi sanasi: ${new Date(selectedLoan.dueDate).toLocaleDateString('uz-UZ')}

    DA'VO MAZMUNI:
    Javobgar ${selectedLoan.borrower.name} yuqorida ko'rsatilgan shartnomaga asosan olingan qarz mablag'ini belgilangan muddatda qaytarmagan. Qarzni undirish bo'yicha da'vo arizasi tayyorlansin.
    `;
    
    const systemInstruction = `Siz O'zbekistondagi malakali yurist yordamchisisiz. Sizning vazifangiz taqdim etilgan qarz shartnomasi ma'lumotlari asosida fuqarolik ishlari bo'yicha sudga topshirish uchun "DA'VO ARIZASI" matnini O'zbekiston Respublikasi Fuqarolik-protsessual kodeksi talablariga muvofiq shakllantirish. Matn rasmiy, yuridik tilda va o'zbek tilida (lotin yozuvida) bo'lishi kerak. Arizada da'vogar, javobgar, da'vo bahosi, holatlar bayoni, qonunchilikka havolalar (ayniqsa, O'zbekiston Respublikasi Fuqarolik Kodeksining 42-bobi, 732-736-moddalari) va sudga talablar aniq ko'rsatilishi shart. Manzil va telefon raqamlar uchun taxminiy ma'lumotlar kiriting.`;

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          systemInstruction: systemInstruction,
        },
      });
      setGeneratedText(response.text);
    } catch (e) {
      console.error(e);
      setError("Hujjatni generatsiya qilishda xatolik yuz berdi. Iltimos, keyinroq qayta urinib ko'ring.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedText);
  };

  return (
    <div className={`fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 modal-enter ${animationClass}`} role="dialog" aria-modal="true">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm modal-backdrop" onClick={onClose}></div>
      
      <div className="relative glassmorphism w-full sm:max-w-2xl rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col modal-content max-h-[90vh]">
        <div className="flex-shrink-0 flex items-center justify-between p-4 sm:p-5 border-b border-white/10">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-white/10">
              <DocumentTextIcon className="h-6 w-6 accent-gradient-text" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Da'vo Arizasini Generatsiya Qilish</h2>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-full text-gray-400 hover:bg-white/10 hover:text-white transition-colors">
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-grow p-6 space-y-4 overflow-y-auto">
          <div>
            <label htmlFor="loan-select" className="block text-sm font-medium text-gray-300 mb-2">
              Muddati o'tgan qarz shartnomasini tanlang:
            </label>
            <select
              id="loan-select"
              value={selectedLoanId}
              onChange={(e) => setSelectedLoanId(e.target.value)}
              className="block w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#1a2035] focus:ring-cyan-400 sm:text-sm transition-all"
            >
              {overdueLoans.map(loan => (
                <option key={loan.id} value={loan.id}>
                  #{loan.id} - {loan.borrower.name} ({loan.amount.toLocaleString('uz-UZ')} so'm)
                </option>
              ))}
            </select>
          </div>
          
          {generatedText && (
            <div className='fade-in space-y-3'>
                 <textarea
                    readOnly
                    value={generatedText}
                    className="w-full h-64 bg-white/5 border border-white/10 rounded-lg p-4 text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-cyan-400 font-mono"
                    placeholder="Generatsiya qilingan ariza matni..."
                />
                <button onClick={handleCopy} className="bg-white/10 text-white font-semibold text-xs px-4 py-2 rounded-md hover:bg-white/20 transition-colors w-full sm:w-auto">
                    Matndan nusxa olish
                </button>
            </div>
          )}

          {error && <p className="text-red-400 text-sm text-center">{error}</p>}
        </div>

        <div className="flex-shrink-0 p-4 sm:p-5 border-t border-white/10 bg-black/10 sm:rounded-b-2xl">
          <button
            type="button"
            onClick={handleGenerate}
            disabled={isLoading || !selectedLoanId}
            className="w-full flex justify-center items-center py-3 px-4 rounded-lg shadow-lg text-sm font-semibold text-white accent-gradient-bg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#1a2035] focus:ring-cyan-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Generatsiya qilinmoqda...
              </>
            ) : (
                <>
                    <SparklesIcon className="w-5 h-5 mr-2"/>
                    AI Yordamida Generatsiya Qilish
                </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default LegalDocumentGeneratorModal;