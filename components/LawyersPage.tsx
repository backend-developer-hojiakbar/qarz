import React, { useState, useMemo } from 'react';
import { type User, type Loan, LoanStatus } from '../types';
import { MOCK_LAWYERS } from '../mockData';
import LawyerCard from './LawyerCard';
import { ScaleIcon, DocumentTextIcon, SparklesIcon } from './icons/Icons';
import LegalDocumentGeneratorModal from './LegalDocumentGeneratorModal';

interface LawyersPageProps {
  user: User;
  myLoans: Loan[];
}

const LawyersPage: React.FC<LawyersPageProps> = ({ user, myLoans }) => {
  const [isGeneratorModalVisible, setIsGeneratorModalVisible] = useState(false);

  const overdueLoansAsLender = useMemo(() => {
    return myLoans.filter(loan => 
      loan.status === LoanStatus.OVERDUE && loan.lender?.id === user.id
    );
  }, [myLoans, user.id]);

  return (
    <>
      <div>
        <div className="text-center mb-10">
            <div className="inline-block bg-white/10 p-4 rounded-2xl">
                <ScaleIcon className="w-10 h-10 text-white accent-gradient-text"/>
            </div>
            <h2 className="text-xl sm:text-3xl font-bold text-white mt-4">Professional Yuridik Yordam</h2>
            <p className="text-sm sm:text-base text-gray-400 max-w-2xl mx-auto mt-2">Qarz undirish va boshqa moliyaviy nizolar bo'yicha tajribali mutaxassislar bilan ishlang.</p>
        </div>

        {overdueLoansAsLender.length > 0 && (
            <div className="glassmorphism p-6 rounded-2xl mb-10 border border-amber-500/20">
                <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                    <div>
                        <h3 className="text-xl font-bold text-amber-300 flex items-center">
                           <DocumentTextIcon className="w-6 h-6 mr-3"/>
                           Sudga Ariza Shakllantirish
                        </h3>
                        <p className="text-gray-300 mt-1 max-w-xl">Muddati o'tgan qarzlar bo'yicha sudga da'vo arizasini Gemini AI yordamida avtomatik ravishda tayyorlang.</p>
                    </div>
                    <button 
                        onClick={() => setIsGeneratorModalVisible(true)}
                        className="w-full md:w-auto accent-gradient-bg text-white font-semibold text-sm px-4 py-2 md:px-6 md:py-3 rounded-md hover:shadow-lg hover:shadow-cyan-500/30 transition-shadow flex items-center justify-center space-x-2 flex-shrink-0"
                    >
                       <SparklesIcon className="w-5 h-5"/>
                       <span>Arizani Generatsiya Qilish</span>
                    </button>
                </div>
            </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {MOCK_LAWYERS.map((lawyer, index) => (
                 <div 
                    key={lawyer.id} 
                    className="fade-in-up" 
                    style={{ animationDelay: `${index * 100}ms` }}
                >
                    <LawyerCard lawyer={lawyer} />
                </div>
            ))}
        </div>
      </div>
      {isGeneratorModalVisible && (
        <LegalDocumentGeneratorModal 
            isVisible={isGeneratorModalVisible}
            onClose={() => setIsGeneratorModalVisible(false)}
            overdueLoans={overdueLoansAsLender}
            currentUser={user}
        />
      )}
    </>
  );
};

export default LawyersPage;