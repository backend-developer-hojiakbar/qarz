import React from 'react';
import { type Loan, type User, LoanStatus } from '../types';
import LoanCard from './ActiveLoanCard';
import { ListBulletIcon } from './icons/Icons';

interface MyLoansProps {
  loans: Loan[];
  currentUser: User;
  onShowDetails: (loan: Loan) => void;
}

const MyLoans: React.FC<MyLoansProps> = ({ loans, currentUser, onShowDetails }) => {
  return (
    <div>
      <div className="space-y-4">
        {loans.length > 0 ? (
          loans.map((loan, index) => (
            <div 
              key={loan.id} 
              className="fade-in-up" 
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <LoanCard 
                loan={loan} 
                currentUser={currentUser} 
                onShowDetails={onShowDetails}
              />
            </div>
          ))
        ) : (
          <div className="text-center py-16 px-4 border-2 border-dashed border-white/10 rounded-lg fade-in">
             <ListBulletIcon className="w-12 h-12 mx-auto text-gray-600" />
            <h3 className="mt-4 text-lg font-semibold text-white">Hisobda operatsiyalar yo'q</h3>
            <p className="mt-1 text-sm text-gray-400">
              Sizning hisobingizda hozircha hech qanday operatsiyalar mavjud emas.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyLoans;