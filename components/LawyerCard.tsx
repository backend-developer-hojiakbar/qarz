import React from 'react';
import { type Lawyer } from '../types';
import { ScaleIcon, StarIcon, UserCircleIcon } from './icons/Icons';

interface LawyerCardProps {
  lawyer: Lawyer;
}

const LawyerCard: React.FC<LawyerCardProps> = ({ lawyer }) => {
  return (
    <div className="glassmorphism rounded-2xl p-6 flex flex-col h-full hover:border-cyan-400/30 border border-transparent transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-cyan-500/10">
      <div className="flex items-center space-x-4 mb-4">
        <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center ring-2 ring-white/10 flex-shrink-0">
            <ScaleIcon className="h-9 w-9 text-gray-300" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-white">{lawyer.name}</h3>
          <p className="text-sm text-cyan-400 font-semibold">{lawyer.specialization}</p>
        </div>
      </div>
      <p className="text-gray-300 text-sm mb-5 flex-grow">{lawyer.description}</p>
      <div className="flex justify-between items-center text-sm border-t border-white/10 pt-4">
        <div className="space-y-1">
            <p className="text-gray-400">Tajriba: <span className="font-semibold text-white">{lawyer.experience} yil</span></p>
            <p className="text-gray-400">Muvaffaqiyat: <span className="font-semibold text-green-400">{lawyer.successRate}%</span></p>
        </div>
        <button className="bg-white/10 text-white font-semibold text-xs px-4 py-2 rounded-md hover:bg-white/20 transition-colors">
            Bog'lanish
        </button>
      </div>
    </div>
  );
};

export default LawyerCard;
