import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Chat } from "@google/genai";
import { XMarkIcon, RobotIcon, UserCircleIcon, ScaleIcon } from './icons/Icons';
import { type Loan, type User } from '../types';

interface AiAssistantModalProps {
  isVisible: boolean;
  onClose: () => void;
  myLoans: Loan[];
  currentUser: User;
}

interface Message {
  sender: 'user' | 'ai';
  text: string;
}

const AiAssistantModal: React.FC<AiAssistantModalProps> = ({ isVisible, onClose, myLoans, currentUser }) => {
  const [animationClass, setAnimationClass] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [userInput, setUserInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [chat, setChat] = useState<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isVisible) {
      document.body.style.overflow = 'hidden';
      setAnimationClass('modal-enter-active');
      
      const loanSummary = myLoans.map(loan => ({
        id: loan.id,
        amount: loan.amount,
        status: loan.status,
        role: loan.borrower.id === currentUser.id ? 'Qarz Oluvchi' : 'Qarz Beruvchi',
        counterpart: (loan.borrower.id === currentUser.id ? loan.lender?.name : loan.borrower.name) || 'Noma\'lum',
        dueDate: loan.dueDate
      }));

      const systemInstruction = `Sen "Huquqiy Maslahatchi"san, O'zbekistondagi P2P kreditlash platformasi uchun yordamchi AI. Vazifang - foydalanuvchilarga qarz shartnomalarining huquqiy jihatlari, O'zbekiston Respublikasi Fuqarolik Kodeksining qarz munosabatlariga oid normalari (ayniqsa 42-bob) va platformadan foydalanish tartibi haqida o'zbek tilida ma'lumot berish.
MUHIM ESLATMA: Sen yuridik maslahat bermaysan, faqat ma'lumot taqdim etasan. Har doim foydalanuvchiga jiddiy masalalarda professional huquqshunosga murojaat qilishni tavsiya qil.

Hozirgi foydalanuvchi: ${currentUser.name}.
Uning shartnomalari haqida ma'lumot (JSON): ${JSON.stringify(loanSummary)}.
Bu ma'lumotdan foydalanib uning shaxsiy savollariga javob ber. Masalan, "Kafilning mas'uliyati qanday?", "Qarzni vaqtida to'lamasam nima bo'ladi?", "5-shartnoma bo'yicha qancha qarzim qolgan?".

Javoblaringda aniqlik, professionallik va xolislikka e'tibor ber. Platformada foiz yoki penya yo'qligini, ammo qarzni o'z vaqtida qaytarmaslik qonuniy oqibatlarga olib kelishi mumkinligini tushuntir.
Suhbatni "Assalomu alaykum, ${currentUser.name}!" deb boshla va "Men sizning shartnomalaringiz bo'yicha huquqiy ma'lumot beruvchi yordamchingizman. Qanday savolingiz bor?" deb davom ettir.`;

      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
      const newChat = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
          systemInstruction: systemInstruction,
        },
      });
      setChat(newChat);
      setMessages([]);
      handleInitialMessage(newChat);

    } else {
      document.body.style.overflow = '';
      setAnimationClass('modal-exit-active');
    }
    return () => { document.body.style.overflow = ''; };
  }, [isVisible]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleInitialMessage = async (activeChat: Chat) => {
      setIsLoading(true);
      setMessages([{ sender: 'ai', text: '' }]);
      try {
        const stream = await activeChat.sendMessageStream({ message: `Assalomu alaykum, ${currentUser.name}! Men sizning shartnomalaringiz bo'yicha huquqiy ma'lumot beruvchi yordamchingizman. Qanday savolingiz bor?` });
        let text = '';
        for await (const chunk of stream) {
            text += chunk.text;
            setMessages([{ sender: 'ai', text: text }]);
        }
      } catch (error) {
          console.error("AI initial message error:", error);
          setMessages([{ sender: 'ai', text: "Salom! Men bilan bog'lanishda xatolik yuz berdi. Iltimos, keyinroq qayta urinib ko'ring." }]);
      } finally {
          setIsLoading(false);
      }
  };


  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim() || isLoading || !chat) return;

    const newUserMessage: Message = { sender: 'user', text: userInput };
    setMessages(prev => [...prev, newUserMessage, { sender: 'ai', text: '' }]);
    setUserInput('');
    setIsLoading(true);

    try {
      const stream = await chat.sendMessageStream({ message: userInput });
      let text = '';
      for await (const chunk of stream) {
        text += chunk.text;
        setMessages(prev => {
          const newMessages = [...prev];
          newMessages[newMessages.length - 1] = { sender: 'ai', text };
          return newMessages;
        });
      }
    } catch (error) {
      console.error("AI chat error:", error);
       setMessages(prev => {
          const newMessages = [...prev];
          newMessages[newMessages.length - 1] = { sender: 'ai', text: "Javob berishda xatolik yuz berdi. Iltimos, qayta urinib ko'ring." };
          return newMessages;
        });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 modal-enter ${animationClass}`} aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm modal-backdrop" onClick={onClose}></div>
      
      <div className="relative glassmorphism w-full sm:max-w-lg h-full sm:h-auto sm:max-h-[80vh] rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col modal-content">
        <div className="flex-shrink-0 flex items-center justify-between p-4 sm:p-5 border-b border-white/10">
          <div className="flex items-center space-x-3">
             <div className="p-2 rounded-lg bg-white/10">
                <ScaleIcon className="h-6 w-6 accent-gradient-text" />
            </div>
            <div>
              <h2 id="modal-title" className="text-xl font-bold text-white">Huquqiy Maslahatchi</h2>
              <p className="text-sm text-gray-400 flex items-center"><span className="w-2 h-2 rounded-full bg-green-400 mr-2"></span>Online</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-full text-gray-400 hover:bg-white/10 hover:text-white transition-colors">
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-grow overflow-y-auto p-4 space-y-6">
          {messages.map((msg, index) => (
            <div key={index} className={`flex items-start gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.sender === 'ai' && (
                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0">
                  <RobotIcon className="h-5 w-5 text-cyan-400" />
                </div>
              )}
              <div className={`max-w-xs md:max-w-md p-3 rounded-2xl ${msg.sender === 'user' ? 'bg-cyan-500/20 rounded-br-lg' : 'bg-white/10 rounded-bl-lg'}`}>
                <p className="text-white text-sm whitespace-pre-wrap">{msg.text}</p>
                 {isLoading && msg.sender === 'ai' && index === messages.length - 1 && <span className="inline-block w-1 h-4 bg-white animate-pulse ml-1"></span>}
              </div>
               {msg.sender === 'user' && (
                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0">
                  <UserCircleIcon className="h-6 w-6 text-gray-300" />
                </div>
              )}
            </div>
          ))}
           <div ref={messagesEndRef} />
        </div>

        <div className="flex-shrink-0 p-4 border-t border-white/10">
          <form onSubmit={handleSendMessage} className="flex items-center gap-3">
            <input
              type="text"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="Savolingizni yozing..."
              disabled={isLoading}
              className="flex-grow block w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#1a2035] focus:ring-cyan-400 sm:text-sm transition-all"
            />
            <button
              type="submit"
              disabled={isLoading || !userInput.trim()}
              className="w-12 h-12 flex-shrink-0 flex items-center justify-center rounded-lg accent-gradient-bg text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5" />
                </svg>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AiAssistantModal;