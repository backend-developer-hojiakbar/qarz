import React from 'react';
import { type Loan } from '../types';
import LoanRequestCard from './LoanRequestCard';
import { BuildingStorefrontIcon } from './icons/Icons';

interface MarketplaceProps {
  requests: Loan[];
  onFund: (loanId: number) => void;
}

const Marketplace: React.FC<MarketplaceProps> = ({ requests, onFund }) => {
  return (
    <div>
      <div className="space-y-4">
        {requests.length > 0 ? (
          requests.map((req, index) => (
            <div 
              key={req.id} 
              className="fade-in-up" 
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <LoanRequestCard 
                request={req}
                onFund={onFund}
              />
            </div>
          ))
        ) : (
          <div className="text-center py-16 px-4 border-2 border-dashed border-white/10 rounded-lg fade-in">
            <BuildingStorefrontIcon className="w-12 h-12 mx-auto text-gray-600" />
            <h3 className="mt-4 text-lg font-semibold text-white">Ochiq so'rovlar yo'q</h3>
            <p className="mt-1 text-sm text-gray-400">
              Hozircha moliyalashtirish uchun ochiq so'rovlar mavjud emas.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Marketplace;