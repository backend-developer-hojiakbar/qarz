import React from 'react';
import { type User } from '../types';
import LoanRequestForm from './LoanRequestForm';
import { useLanguage } from '../contexts/LanguageContext';

interface LoanRequestPageProps {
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

const LoanRequestPage: React.FC<LoanRequestPageProps> = ({ user, allUsers, onCreateAgreement }) => {
  const { t } = useLanguage();
  return (
    <div className="fade-in">
        <div className="text-center mb-10">
            <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">{t('newLoanRequestTitle')}</h1>
            <p className="mt-3 text-sm sm:text-base text-gray-300 max-w-md mx-auto">
                {t('newLoanRequestSubtitle')}
            </p>
        </div>
        <div className="max-w-2xl mx-auto glassmorphism p-6 sm:p-8 rounded-2xl shadow-2xl fade-in-up">
            <LoanRequestForm 
                user={user} 
                allUsers={allUsers}
                onCreateAgreement={onCreateAgreement} 
            />
        </div>
    </div>
  );
};

export default LoanRequestPage;