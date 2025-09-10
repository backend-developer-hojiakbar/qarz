import React from 'react';

interface SummaryCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
}

const SummaryCard: React.FC<SummaryCardProps> = ({ title, value, icon }) => {
  return (
    <div className="glassmorphism p-3 rounded-xl flex items-center space-x-3 transition-all duration-300 hover:bg-white/20 hover:-translate-y-1 hover:shadow-2xl hover:shadow-cyan-500/10">
      <div className="p-2.5 rounded-lg bg-white/5">
        {icon}
      </div>
      <div>
        <p className="text-xs text-gray-400 font-medium">{title}</p>
        <p className="text-base font-bold text-white">{value}</p>
      </div>
    </div>
  );
};

export default SummaryCard;