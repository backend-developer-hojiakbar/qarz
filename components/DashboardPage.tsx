import React, { useMemo } from 'react';
import { type User, type Loan } from '../types';
import MyLoans from './MyLoans';
import SummaryCard from './SummaryCard';
import { BanknotesIcon, ArrowTrendingUpIcon, ArrowTrendingDownIcon, ReceiptPercentIcon } from './icons/Icons';
import { calculateDashboardStats } from '../utils/loanUtils';
import { useLanguage } from '../contexts/LanguageContext';

interface DashboardPageProps {
  user: User;
  myLoans: Loan[];
  onShowDetails: (loan: Loan) => void;
}

const DashboardPage: React.FC<DashboardPageProps> = ({ user, myLoans, onShowDetails }) => {
  const { t } = useLanguage();
  const stats = useMemo(() => calculateDashboardStats(myLoans, user.id), [myLoans, user.id]);

  return (
    <div className="fade-in flex flex-col h-full">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
            <div className="fade-in-up" style={{animationDelay: '100ms'}}><SummaryCard 
                title={t('statTotalLent')}
                value={`${stats.totalLent.toLocaleString('uz-UZ')} ${t('currencyUzs')}`}
                icon={<ArrowTrendingUpIcon className="w-6 h-6 text-green-400" />}
            /></div>
            <div className="fade-in-up" style={{animationDelay: '200ms'}}><SummaryCard 
                title={t('statTotalBorrowed')}
                value={`${stats.totalBorrowed.toLocaleString('uz-UZ')} ${t('currencyUzs')}`}
                icon={<ArrowTrendingDownIcon className="w-6 h-6 text-red-400" />}
            /></div>
            <div className="fade-in-up" style={{animationDelay: '300ms'}}><SummaryCard 
                title={t('statActiveLoans')}
                value={stats.activeLoanCount.toString()}
                icon={<BanknotesIcon className="w-6 h-6 text-cyan-400" />}
            /></div>
            <div className="fade-in-up" style={{animationDelay: '400ms'}}><SummaryCard 
                title={t('statRepaymentRate')}
                value={`${stats.repaymentRate}%`}
                icon={<ReceiptPercentIcon className="w-6 h-6 text-amber-400" />}
            /></div>
        </div>

        <div className="glassmorphism p-3 sm:p-6 rounded-2xl shadow-2xl fade-in-up flex-grow flex flex-col overflow-hidden" style={{animationDelay: '500ms'}}>
             <div className="mb-6">
                <h2 className="text-xl font-bold text-white">{t('myOperations')}</h2>
             </div>
            <div className="flex-grow overflow-y-auto">
                 <MyLoans 
                    loans={myLoans} 
                    currentUser={user} 
                    onShowDetails={onShowDetails}
                />
            </div>
        </div>
    </div>
  );
};

export default DashboardPage;