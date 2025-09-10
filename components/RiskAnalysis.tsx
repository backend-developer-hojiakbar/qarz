import React from 'react';
import { ShieldCheckIcon, ShieldExclamationIcon, ShieldHalfFullIcon } from './icons/Icons';
import { type RiskAnalysisResult } from '../types';

interface RiskAnalysisProps {
  result: RiskAnalysisResult;
}

const riskStyles = {
    "Past": {
        bg: 'bg-green-500/10',
        text: 'text-green-300',
        border: 'border-green-500/20',
        icon: <ShieldCheckIcon className="w-6 h-6" />
    },
    "O'rta": {
        bg: 'bg-amber-500/10',
        text: 'text-amber-300',
        border: 'border-amber-500/20',
        icon: <ShieldHalfFullIcon className="w-6 h-6" />
    },
    "Yuqori": {
        bg: 'bg-red-500/10',
        text: 'text-red-300',
        border: 'border-red-500/20',
        icon: <ShieldExclamationIcon className="w-6 h-6" />
    },
     "Error": {
        bg: 'bg-gray-500/10',
        text: 'text-gray-300',
        border: 'border-gray-500/20',
        icon: <ShieldExclamationIcon className="w-6 h-6" />
    }
};

const RiskAnalysis: React.FC<RiskAnalysisProps> = ({ result }) => {
  if (result.error) {
     const style = riskStyles["Error"];
     return (
        <div className={`p-4 rounded-lg border ${style.bg} ${style.border}`}>
            <div className="flex items-center space-x-3">
                 <div className={style.text}>{style.icon}</div>
                 <h4 className={`text-lg font-bold ${style.text}`}>Xatolik</h4>
            </div>
            <p className="text-sm text-gray-300 mt-2 pl-9">{result.error}</p>
        </div>
    );
  }
  
  const { riskLevel, explanation } = result;
  const style = riskStyles[riskLevel] || riskStyles["Error"];

  return (
    <div className={`p-4 rounded-lg border ${style.bg} ${style.border}`}>
        <div className="flex items-center space-x-3">
            <div className={style.text}>{style.icon}</div>
            <h4 className={`text-lg font-bold ${style.text}`}>Risk darajasi: {riskLevel}</h4>
        </div>
        <p className="text-sm text-gray-300 mt-2 pl-9">{explanation}</p>
    </div>
  );
};

export default RiskAnalysis;