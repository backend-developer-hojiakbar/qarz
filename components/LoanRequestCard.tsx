import React from 'react';
import { type Loan } from '../types';
import { StarIcon, CalendarDaysIcon, CheckBadgeIcon } from './icons/Icons';

interface LoanRequestCardProps {
  request: Loan;
  onFund: (loanId: number) => void;
}

const LoanRequestCard: React.FC<LoanRequestCardProps> = ({ request, onFund }) => {
  const { borrower } = request;

  return (
    <div className="border border-white/10 rounded-xl p-4 bg-white/5 hover:bg-white/10 transition-all duration-300 group hover:border-amber-400/30 hover:shadow-2xl hover:shadow-amber-500/10 hover:-translate-y-1">
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
        <div className="flex-grow">
          <div className="flex items-center space-x-3 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-400 bg-amber-500/10 px-2 py-1 rounded">SO'ROV</span>
            <p className="font-bold text-lg text-white">
                {request.currency === 'USD' ? '$' : ''}{request.amount.toLocaleString(request.currency === 'USD' ? 'en-US' : 'uz-UZ')}{request.currency === 'UZS' ? ' so\'m' : ''}
            </p>
          </div>
          <div className="flex items-center text-sm text-gray-300 space-x-4">
              <div className="flex items-center" title="Muddati">
                  <CalendarDaysIcon className="w-4 h-4 mr-1.5 text-gray-400"/>
                  <span>{request.term} oy</span>
              </div>
          </div>
        </div>
        
        <div className="w-full sm:w-auto sm:text-right">
            <p className="font-semibold text-white">{borrower.name}</p>
            <div className="flex items-center sm:justify-end text-xs mt-1 space-x-3">
                <div className="flex items-center text-amber-400">
                    <StarIcon className="w-3.5 h-3.5 mr-1" />
                    <span>Reyting: {borrower.rating}</span>
                </div>
                {borrower.passportVerified && (
                    <div className="flex items-center text-green-400" title="Pasport tasdiqlangan">
                        <CheckBadgeIcon className="w-4 h-4" />
                    </div>
                )}
            </div>
        </div>
      </div>
      
      <div className="pt-3 mt-3 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center text-sm gap-3">
        <p className="text-gray-400">
            Yaratilgan sana: <span className="font-semibold text-gray-200">{new Date(request.requestDate).toLocaleDateString('uz-UZ')}</span>
        </p>
        <button onClick={() => onFund(request.id)} className="w-full sm:w-auto accent-gradient-bg text-white font-semibold text-sm px-4 py-1.5 rounded-md hover:shadow-lg hover:shadow-cyan-500/30 transition-shadow">
            Moliyalashtirish
        </button>
      </div>
    </div>
  );
};

export default LoanRequestCard;