import React from 'react';
import { type Loan, LoanStatus, type User } from '../types';
import { ClockIcon, CheckCircleIcon, ExclamationTriangleIcon, XCircleIcon, ArrowUpRightIcon, ArrowDownLeftIcon } from './icons/Icons';
import { useLanguage } from '../contexts/LanguageContext';

interface LoanCardProps {
  loan: Loan;
  currentUser: User;
  onShowDetails: (loan: Loan) => void;
}

const getStatusInfo = (status: LoanStatus, t: (key: string) => string) => {
  const statusKeyMap: Record<LoanStatus, string> = {
    [LoanStatus.AWAITING_APPROVAL]: 'statusAwaitingApproval',
    [LoanStatus.ACTIVE]: 'statusActive',
    [LoanStatus.PAID]: 'statusPaid',
    [LoanStatus.OVERDUE]: 'statusOverdue',
    [LoanStatus.DECLINED]: 'statusDeclined',
  };
  
  const stylesMap = {
    [LoanStatus.AWAITING_APPROVAL]: { text: 'text-cyan-300', icon: <ClockIcon className="w-4 h-4" /> },
    [LoanStatus.ACTIVE]: { text: 'text-amber-300', icon: <ClockIcon className="w-4 h-4" /> },
    [LoanStatus.PAID]: { text: 'text-green-400', icon: <CheckCircleIcon className="w-4 h-4" /> },
    [LoanStatus.OVERDUE]: { text: 'text-red-400', icon: <ExclamationTriangleIcon className="w-4 h-4" /> },
    [LoanStatus.DECLINED]: { text: 'text-gray-500', icon: <XCircleIcon className="w-4 h-4" /> },
  };

  const info = stylesMap[status];
  return { ...info, name: t(statusKeyMap[status]) };
};


const LoanCard: React.FC<LoanCardProps> = ({ loan, currentUser, onShowDetails }) => {
  const { t } = useLanguage();
  const { text, icon, name } = getStatusInfo(loan.status, t);
  const isCurrentUserBorrower = loan.borrower.id === currentUser.id;
  
  const counterpart = isCurrentUserBorrower ? loan.lender : loan.borrower;

  const getTransactionIcon = () => {
    if (isCurrentUserBorrower) {
      return <div className="p-2.5 bg-red-500/20 rounded-full mr-3"><ArrowDownLeftIcon className="w-5 h-5 text-red-400" /></div>;
    }
    return <div className="p-2.5 bg-green-500/20 rounded-full mr-3"><ArrowUpRightIcon className="w-5 h-5 text-green-400" /></div>;
  };
  
  const getCounterpartText = () => {
    if (isCurrentUserBorrower) {
        return `${t('from')}: ${counterpart?.name}`;
    }
    return `${t('to')}: ${counterpart?.name}`;
  }

  return (
    <div 
        onClick={() => onShowDetails(loan)}
        className="cursor-pointer border border-white/10 rounded-xl p-3 bg-white/5 hover:bg-white/10 transition-all duration-300 group hover:border-cyan-400/30 hover:shadow-2xl hover:shadow-cyan-500/10 hover:-translate-y-1">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div className="flex items-center w-full sm:w-auto">
            {getTransactionIcon()}
           <div>
              <p className="font-bold text-base text-white">
                {loan.currency === 'USD' ? '$' : ''}{loan.amount.toLocaleString(loan.currency === 'USD' ? 'en-US' : 'uz-UZ')}{loan.currency === 'UZS' ? ` ${t('currencyUzs')}` : ''}
              </p>
              <p className="text-sm text-gray-400">
                {getCounterpartText()}
              </p>
            </div>
        </div>
        <div className="w-full sm:w-auto flex flex-col items-start sm:items-end gap-1">
          <div className={`flex-shrink-0 flex items-center space-x-2 px-3 py-1 text-xs font-medium rounded-full bg-white/5 ${text}`}>
            {icon}
            <span>{name}</span>
          </div>
           <p className="text-gray-400 text-xs">
              {t('dueDateLabel')}: <span className="font-semibold text-gray-200">{new Date(loan.dueDate).toLocaleDateString('uz-UZ')}</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoanCard;