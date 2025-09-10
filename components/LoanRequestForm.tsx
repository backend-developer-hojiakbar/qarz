import React, { useState, useEffect, useMemo } from 'react';
import { PlusCircleIcon, SparklesIcon, XMarkIcon, UsersIcon } from './icons/Icons';
import { type User, type RiskAnalysisResult } from '../types';
import { GoogleGenAI, Type } from "@google/genai";
import RiskAnalysis from './RiskAnalysis';
import LegalObligationModal from './LegalObligationModal';
import ClickPaymentModal from './ClickPaymentModal';

interface LoanAgreementFormProps {
  user: User;
  allUsers: User[];
  onCreateAgreement: (
    amount: number, 
    term: number, 
    lenderId: number, 
    currency: 'UZS' | 'USD',
    exchangeRate: number | undefined,
    witnessIds: number[],
    purpose: string
  ) => void;
}

const LoanAgreementForm: React.FC<LoanAgreementFormProps> = ({ user, allUsers, onCreateAgreement }) => {
  const [amount, setAmount] = useState('');
  const [term, setTerm] = useState('');
  const [purpose, setPurpose] = useState('');
  const [lenderId, setLenderId] = useState('');
  const [currency, setCurrency] = useState<'UZS' | 'USD'>('UZS');
  const [exchangeRate, setExchangeRate] = useState('');
  const [witnessIds, setWitnessIds] = useState<string[]>(['']);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<RiskAnalysisResult | null>(null);
  const [isLegalModalVisible, setIsLegalModalVisible] = useState(false);
  const [isPaymentModalVisible, setIsPaymentModalVisible] = useState(false);
  
  const [loanDataForPayment, setLoanDataForPayment] = useState<null | {
      amount: number;
      term: number;
      lenderId: number;
      currency: 'UZS' | 'USD';
      exchangeRate: number | undefined;
      witnessIds: number[];
      purpose: string;
  }>(null);

  const [lenderError, setLenderError] = useState('');
  const [witnessErrors, setWitnessErrors] = useState<string[]>(['']);

  const lender = useMemo(() => {
    if (!lenderId) return null;
    return allUsers.find(u => u.id === Number(lenderId));
  }, [allUsers, lenderId]);
  
  const witnesses = useMemo(() => {
    return witnessIds.map(id => id ? allUsers.find(u => u.id === Number(id)) : null);
  }, [allUsers, witnessIds]);

  useEffect(() => {
    if (!lenderId) {
        setLenderError('');
        return;
    }
    const idNum = Number(lenderId);
    if (idNum === user.id) {
        setLenderError("O'zingizga qarz bera olmaysiz.");
    } else if (!lender) {
        setLenderError("Ushbu ID raqamli foydalanuvchi topilmadi.");
    } else {
        setLenderError('');
    }
  }, [lenderId, user.id, allUsers, lender]);

  useEffect(() => {
    const newErrors = witnessIds.map(id => {
      if (!id) return '';
      const idNum = Number(id);
      if (idNum === user.id) return "O'zingiz guvoh bo'la olmaysiz.";
      if (idNum === Number(lenderId)) return "Qarz beruvchi guvoh bo'la olmaydi.";
      if (witnessIds.filter(wId => wId && wId === id).length > 1) return "Guvoh takrorlandi.";
      if (!allUsers.find(u => u.id === idNum)) return "Foydalanuvchi topilmadi.";
      return '';
    });
    setWitnessErrors(newErrors);
  }, [witnessIds, user.id, lenderId, allUsers]);

  const handleWitnessIdChange = (index: number, value: string) => {
    const newWitnessIds = [...witnessIds];
    newWitnessIds[index] = value;
    setWitnessIds(newWitnessIds);
  };

  const addWitnessInput = () => {
    setWitnessIds([...witnessIds, '']);
    setWitnessErrors([...witnessErrors, '']);
  };

  const removeWitnessInput = (index: number) => {
    if (witnessIds.length <= 1) { // Always keep at least one, but clear it
        setWitnessIds(['']);
        setWitnessErrors(['']);
        return;
    }
    const newWitnessIds = witnessIds.filter((_, i) => i !== index);
    const newWitnessErrors = witnessErrors.filter((_, i) => i !== index);
    setWitnessIds(newWitnessIds);
    setWitnessErrors(newWitnessErrors);
  };

  const handleRiskAnalysis = async () => {
    if (!amount || !term || !lender || lenderError || !purpose) {
        alert("Riskni tahlil qilish uchun 'Qarz miqdori', 'Qaytarish muddati', 'Qarz maqsadi' va 'Qarz beruvchi' maydonlarini to'g'ri to'ldiring.");
        return;
    }
    setIsAnalyzing(true);
    setAnalysisResult(null);

    const prompt = `
      Foydalanuvchi ma'lumotlari:
      - Qarz oluvchi: ${user.name}, ID: ${user.id}, Reyting: ${user.rating}, Pasport tasdiqlangan: ${user.passportVerified}, Manzil tasdiqlangan: ${user.addressVerified}
      - Qarz beruvchi: ${lender.name}, ID: ${lender.id}, Reyting: ${lender.rating}
      
      Qarz shartlari (foizsiz va penyasiz):
      - Miqdor: ${amount} ${currency}
      ${currency === 'USD' ? `- Kurs: 1 USD = ${exchangeRate} UZS` : ''}
      - Muddat: ${term} oy
      - Maqsad: ${purpose}
      
      Ushbu ma'lumotlarga asoslanib, qarz oluvchining qarzni qaytara olmaslik riskini tahlil qiling.
    `;

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "Siz O'zbekistondagi P2P kreditlash platformasi uchun moliyaviy risk tahlilchisisiz. Taqdim etilgan ma'lumotlar asosida riskni baholang va natijani o'zbek tilida JSON formatida qaytaring. 'explanation' qisqa va tushunarli bo'lsin. Penya tavsiya qilmang, chunki bu shartnomada ko'zda tutilmagan.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              riskLevel: { type: Type.STRING, description: "Risk darajasi ('Past', 'O\\'rta', 'Yuqori')" },
              explanation: { type: Type.STRING, description: "Risk darajasining qisqa tushuntirishi." },
            },
            required: ["riskLevel", "explanation"]
          }
        }
      });

      const jsonString = response.text.trim();
      const result = JSON.parse(jsonString) as Omit<RiskAnalysisResult, 'suggestedPenaltyRate'>;
      setAnalysisResult({ ...result, suggestedPenaltyRate: 0 });
    } catch (error) {
        console.error("Risk analysis failed:", error);
        setAnalysisResult({ 
            riskLevel: "Yuqori",
            explanation: '',
            suggestedPenaltyRate: 0,
            error: "Riskni tahlil qilishda xatolik yuz berdi. Iltimos, keyinroq qayta urinib ko'ring yoki ma'lumotlarni to'g'ri kiritganingizni tekshiring." 
        });
    } finally {
        setIsAnalyzing(false);
    }
  };

  const isFormValid = !!(amount && term && lenderId && purpose && agreedToTerms && lender && !lenderError && (currency === 'UZS' || (currency === 'USD' && exchangeRate)) && witnessIds.every((id, i) => !id || !witnessErrors[i]));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isFormValid) {
        const validWitnessIds = witnessIds
            .map(id => Number(id))
            .filter(id => !isNaN(id) && id > 0);
        
        setLoanDataForPayment({
            amount: Number(amount),
            term: Number(term),
            lenderId: Number(lenderId),
            currency,
            exchangeRate: currency === 'USD' ? Number(exchangeRate) : undefined,
            witnessIds: validWitnessIds,
            purpose
        });
        
        setIsPaymentModalVisible(true);
    }
  };

  const handlePaymentSuccess = () => {
    if (loanDataForPayment) {
        setIsSubmitting(true);
        onCreateAgreement(
            loanDataForPayment.amount,
            loanDataForPayment.term,
            loanDataForPayment.lenderId,
            loanDataForPayment.currency,
            loanDataForPayment.exchangeRate,
            loanDataForPayment.witnessIds,
            loanDataForPayment.purpose
        );
        
        // Reset form
        setAmount('');
        setTerm('');
        setLenderId('');
        setPurpose('');
        setCurrency('UZS');
        setExchangeRate('');
        setWitnessIds(['']);
        setAnalysisResult(null);
        setAgreedToTerms(false);
        setIsSubmitting(false);
        setLoanDataForPayment(null);
    }
  };

  return (
    <div className="p-2">
      <h2 className="text-xl font-bold text-white mb-6 flex items-center">
        <PlusCircleIcon className="w-7 h-7 mr-3 accent-gradient-text" />
        Qarz olish
      </h2>
      <form onSubmit={handleSubmit} className="space-y-5">
        
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">Valyuta</label>
          <div className="flex w-full bg-white/5 border border-white/10 rounded-lg p-1">
            <button type="button" onClick={() => setCurrency('UZS')} className={`w-1/2 py-2 text-sm font-semibold rounded-md transition-colors ${currency === 'UZS' ? 'bg-cyan-500/50 text-white' : 'text-gray-300 hover:bg-white/10'}`}>So'm</button>
            <button type="button" onClick={() => setCurrency('USD')} className={`w-1/2 py-2 text-sm font-semibold rounded-md transition-colors ${currency === 'USD' ? 'bg-cyan-500/50 text-white' : 'text-gray-300 hover:bg-white/10'}`}>Dollar</button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label htmlFor="amount" className="block text-sm font-medium text-gray-300 mb-1">
                Qarz miqdori ({currency === 'UZS' ? "so'm" : "$"})
              </label>
              <input type="number" id="amount" value={amount} onChange={(e) => setAmount(e.target.value)}
                className="mt-1 block w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#1a2035] focus:ring-[#00f2fe] sm:text-sm transition-all"
                placeholder={currency === 'UZS' ? "5 000 000" : "500"} required />
            </div>
            {currency === 'USD' ? (
                <div className="fade-in">
                  <label htmlFor="exchangeRate" className="block text-sm font-medium text-gray-300 mb-1">
                    Bugungi kurs (1$ = ? so'm)
                  </label>
                  <input type="number" id="exchangeRate" value={exchangeRate} onChange={(e) => setExchangeRate(e.target.value)}
                    className="mt-1 block w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#1a2035] focus:ring-[#00f2fe] sm:text-sm transition-all"
                    placeholder="12650.50" required />
                </div>
            ) : (
                 <div>
                  <label htmlFor="term" className="block text-sm font-medium text-gray-300 mb-1">
                    Qaytarish muddati (oy)
                  </label>
                  <input type="number" id="term" value={term} onChange={(e) => setTerm(e.target.value)}
                    className="mt-1 block w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#1a2035] focus:ring-[#00f2fe] sm:text-sm transition-all"
                    placeholder="12" required />
                </div>
            )}
        </div>
        {currency === 'USD' && (
             <div>
              <label htmlFor="term-usd" className="block text-sm font-medium text-gray-300 mb-1">
                Qaytarish muddati (oy)
              </label>
              <input type="number" id="term-usd" value={term} onChange={(e) => setTerm(e.target.value)}
                className="mt-1 block w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#1a2035] focus:ring-[#00f2fe] sm:text-sm transition-all"
                placeholder="12" required />
            </div>
        )}
        
        <div>
          <label htmlFor="purpose" className="block text-sm font-medium text-gray-300 mb-1">
            Qarz maqsadi
          </label>
          <input 
            type="text" 
            id="purpose" 
            value={purpose} 
            onChange={(e) => setPurpose(e.target.value)}
            className="mt-1 block w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#1a2035] focus:ring-[#00f2fe] sm:text-sm transition-all"
            placeholder="Masalan, avtomobil ta'miri, o'qish kontrakti" 
            required 
          />
        </div>

        <div>
            <label htmlFor="lenderId" className="block text-sm font-medium text-gray-300 mb-1">
                Qarz beruvchi ID raqami
            </label>
            <div className="relative mt-1">
                <input 
                    type="number" 
                    id="lenderId" 
                    value={lenderId} 
                    onChange={(e) => setLenderId(e.target.value)}
                    className={`block w-full px-4 py-3 bg-white/5 border rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#1a2035] sm:text-sm transition-all ${lenderError ? 'border-red-500/50 ring-1 ring-red-500' : 'border-white/10 focus:ring-[#00f2fe]'}`}
                    placeholder="Foydalanuvchi ID raqamini kiriting"
                    required 
                />
                {lender && !lenderError && (
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center text-sm text-gray-300 pointer-events-none">
                        <span className="bg-green-500/20 text-green-300 px-2 py-1 rounded text-xs font-semibold">{lender.name}</span>
                    </div>
                )}
            </div>
            {lenderError && <p className="text-red-400 text-xs mt-1 px-1">{lenderError}</p>}
        </div>

        <div className="border-t border-white/10 pt-5 space-y-3">
          <label className="block text-sm font-medium text-gray-300 mb-1">Guvohlar (ixtiyoriy)</label>
          {witnessIds.map((id, index) => (
             <div key={index} className="space-y-1">
               <div className="relative">
                  <input 
                      type="number" 
                      value={id} 
                      onChange={(e) => handleWitnessIdChange(index, e.target.value)}
                      className={`block w-full pl-4 pr-10 py-3 bg-white/5 border rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#1a2035] sm:text-sm transition-all ${witnessErrors[index] ? 'border-red-500/50 ring-1 ring-red-500' : 'border-white/10 focus:ring-[#00f2fe]'}`}
                      placeholder={`Guvoh ${index + 1} ID raqami`}
                  />
                  {witnesses[index] && !witnessErrors[index] && (
                    <div className="absolute inset-y-0 right-10 pr-3 flex items-center text-sm text-gray-300 pointer-events-none">
                        <span className="bg-green-500/20 text-green-300 px-2 py-1 rounded text-xs font-semibold">{witnesses[index]?.name}</span>
                    </div>
                  )}
                  <button type="button" onClick={() => removeWitnessInput(index)} className="absolute inset-y-0 right-0 px-3 flex items-center text-gray-500 hover:text-white">
                      <XMarkIcon className="w-5 h-5"/>
                  </button>
              </div>
              {witnessErrors[index] && <p className="text-red-400 text-xs px-1">{witnessErrors[index]}</p>}
            </div>
          ))}
          <button type="button" onClick={addWitnessInput} className="text-sm font-semibold text-cyan-400 hover:text-cyan-300 flex items-center">
            <UsersIcon className="w-4 h-4 mr-2"/> Yana guvoh qo'shish
          </button>
        </div>
        
        {analysisResult && (
          <div className="fade-in">
            <RiskAnalysis result={analysisResult} />
          </div>
        )}

        <div className="relative flex items-start pt-4">
            <div className="flex h-6 items-center">
                <input id="terms" type="checkbox" checked={agreedToTerms} onChange={(e) => setAgreedToTerms(e.target.checked)}
                    className="h-4 w-4 rounded border-gray-300 bg-white/10 text-cyan-500 focus:ring-cyan-500" />
            </div>
            <div className="ml-3 text-sm leading-6">
                <label htmlFor="terms" className="font-medium text-gray-300">
                    Men ushbu harakat <button type="button" onClick={() => setIsLegalModalVisible(true)} className="text-cyan-400 hover:underline font-medium">yuridik majburiyat</button> yuklashini tushunaman va platforma qoidalariga roziman.
                </label>
            </div>
        </div>


        <div className="pt-2 space-y-3">
            <button type="button" onClick={handleRiskAnalysis} disabled={isAnalyzing || !lender || !!lenderError}
              className="w-full flex justify-center items-center py-3 px-4 border border-cyan-400/50 rounded-lg shadow-lg text-sm font-semibold text-cyan-300 bg-cyan-500/10 hover:bg-cyan-500/20 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#1a2035] focus:ring-[#00f2fe] transition-all disabled:opacity-50 disabled:cursor-not-allowed">
              {isAnalyzing ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Tahlil qilinmoqda...
                </>
              ) : (
                <>
                  <SparklesIcon className="w-5 h-5 mr-2" />
                  Riskni tahlil qilish
                </>
              )}
            </button>
            <button type="submit" disabled={isSubmitting || !isFormValid}
              className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-lg text-sm font-semibold text-white accent-gradient-bg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#1a2035] focus:ring-[#00f2fe] transition-all disabled:opacity-50 disabled:cursor-not-allowed">
               {isSubmitting ? 'Yuborilmoqda...' : "Taklif yuborish (5,000 so'm)"}
            </button>
        </div>
      </form>
      {isLegalModalVisible && (
        <LegalObligationModal
          isVisible={isLegalModalVisible}
          onClose={() => setIsLegalModalVisible(false)}
        />
      )}
      {isPaymentModalVisible && (
        <ClickPaymentModal
            isVisible={isPaymentModalVisible}
            onClose={() => setIsPaymentModalVisible(false)}
            onPaymentSuccess={handlePaymentSuccess}
            amount={5000}
            serviceName="Qarzdorlik Platformasi"
            purpose="Yangi so'rov yaratish"
        />
      )}
    </div>
  );
};

export default LoanAgreementForm;