import React from 'react';
import { ChatBubbleLeftEllipsisIcon } from './icons/Icons';

interface AiFabProps {
  onOpen: () => void;
}

const AiFab: React.FC<AiFabProps> = ({ onOpen }) => {
  return (
    <button
      onClick={onOpen}
      className="fixed bottom-6 right-6 z-40 w-16 h-16 rounded-full accent-gradient-bg text-white shadow-2xl shadow-cyan-500/30 flex items-center justify-center transition-transform duration-300 hover:scale-110 focus:outline-none focus:ring-4 focus:ring-cyan-400/50"
      aria-label="Moliyaviy Maslahatchini ochish"
    >
      <ChatBubbleLeftEllipsisIcon className="w-8 h-8" />
    </button>
  );
};

export default AiFab;
