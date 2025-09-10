import React, { useState, useEffect } from 'react';
import jsPDF from 'jspdf';
import { type Loan, type User, LoanStatus, EvidenceFile } from '../types';
import { XMarkIcon, BriefcaseIcon, StarIcon, CheckBadgeIcon, UsersIcon, ClipboardDocumentListIcon, BanknotesIcon, DocumentArrowDownIcon, CheckIcon, PencilSquareIcon, ShieldCheckIcon, ScaleIcon, CheckCircleIcon, PaperClipIcon, PhotoIcon, VideoCameraIcon, DocumentIcon, InformationCircleIcon, XMarkIcon as XMarkSolid, CheckIcon as CheckSolid, KeyIcon } from './icons/Icons';
import { InterRegular } from '../utils/inter-font';

interface LoanDetailsModalProps {
  loan: Loan;
  currentUser: User;
  allUsers: User[];
  onClose: () => void;
  isVisible: boolean;
  onAddEvidence: (loanId: number, file: EvidenceFile) => void;
  onLoanAction: (loanId: number, newStatus: LoanStatus) => void;
  onMarkAsPaid: (loanId: number) => void;
}

const statusStyles = {
  [LoanStatus.AWAITING_APPROVAL]: { text: 'text-cyan-300', name: "Tasdiqlash kutilmoqda" },
  [LoanStatus.ACTIVE]: { text: 'text-amber-300', name: "Aktiv" },
  [LoanStatus.PAID]: { text: 'text-green-400', name: "To'langan" },
  [LoanStatus.OVERDUE]: { text: 'text-red-400', name: "Muddati o'tgan" },
  [LoanStatus.DECLINED]: { text: 'text-gray-500', name: "Rad etilgan" },
};

const UserCard: React.FC<{user: User, role: string}> = ({ user, role }) => (
    <div className="bg-white/5 p-4 rounded-lg flex-1">
        <p className="text-sm text-gray-400 mb-2">{role}</p>
        <p className="font-bold text-white text-lg">{user.name}</p>
        <div className="flex items-center text-xs mt-2 space-x-3 flex-wrap gap-y-1">
            <span className="text-gray-300">ID: {user.id}</span>
             <div className="flex items-center text-amber-400">
                <StarIcon className="w-3.5 h-3.5 mr-1" />
                <span>{user.rating}</span>
            </div>
            {user.passportVerified && (
                <div className="flex items-center text-green-400">
                    <ShieldCheckIcon className="w-4 h-4 mr-1" />
                    <span>Pasport</span>
                </div>
            )}
             {user.addressVerified && (
                <div className="flex items-center text-cyan-400">
                    <CheckBadgeIcon className="w-4 h-4 mr-1" />
                    <span>Manzil</span>
                </div>
            )}
        </div>
    </div>
);

const SignatureStatus: React.FC<{ name: string, date?: string }> = ({ name, date }) => (
    <div className={`p-3 rounded-lg flex items-center justify-between ${date ? 'bg-green-500/10' : 'bg-white/5'}`}>
        <p className={`font-semibold ${date ? 'text-green-300' : 'text-gray-300'}`}>{name}</p>
        {date ? (
            <div className="flex items-center space-x-2">
                <span className="text-xs text-gray-400">{new Date(date).toLocaleString('uz-UZ')}</span>
                <CheckCircleIcon className="w-5 h-5 text-green-400"/>
            </div>
        ) : (
            <span className="text-xs text-amber-400 font-semibold">Kutilmoqda...</span>
        )}
    </div>
);

const getFileIcon = (fileType: string) => {
    if (fileType.startsWith('image/')) return <PhotoIcon className="w-6 h-6 text-purple-400" />;
    if (fileType.startsWith('video/')) return <VideoCameraIcon className="w-6 h-6 text-red-400" />;
    return <DocumentIcon className="w-6 h-6 text-blue-400" />;
}

const LoanDetailsModal: React.FC<LoanDetailsModalProps> = ({ loan, onClose, allUsers, isVisible, currentUser, onAddEvidence, onLoanAction, onMarkAsPaid }) => {
  const [animationClass, setAnimationClass] = useState('');
  const { text, name } = statusStyles[loan.status];
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isPasswordPromptVisible, setIsPasswordPromptVisible] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    if (isVisible) {
      document.body.style.overflow = 'hidden';
      setAnimationClass('modal-enter-active');
    } else {
      document.body.style.overflow = '';
      setAnimationClass('modal-exit-active');
    }
    return () => {
        document.body.style.overflow = '';
    };
  }, [isVisible]);
  
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
        const newEvidence: EvidenceFile = {
            name: file.name,
            type: file.type,
            uploaderId: currentUser.id,
            dataUrl: reader.result as string,
        };
        onAddEvidence(loan.id, newEvidence);
        setIsUploading(false);
    };
    reader.onerror = () => {
        alert("Faylni o'qishda xatolik yuz berdi.");
        setIsUploading(false);
    };
  };

  const handleDownloadPdf = () => {
    if (!loan.legalDocument) return;

    const doc = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' });
    
    if (InterRegular) {
        try {
            doc.addFileToVFS('Inter-Regular.ttf', InterRegular);
            doc.addFont('Inter-Regular.ttf', 'Inter', 'normal');
            doc.addFont('Inter-Regular.ttf', 'Inter', 'bold');
            doc.setFont('Inter');
        } catch (e) {
            console.error("Failed to load custom font, falling back to default.", e);
        }
    } else {
        console.warn("Custom font data is missing. Falling back to default font. Some characters may not render correctly.");
    }

    const pageHeight = doc.internal.pageSize.getHeight();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 15;
    const usableWidth = pageWidth - margin * 2;
    let y = margin + 5;

    const documentParts = loan.legalDocument.split('<--newpage-->');

    const addHeader = (pageNum: number) => {
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text(`Qarzdorlik Platformasi | Shartnoma #${loan.id}`, margin, margin / 2);
        doc.setTextColor(0);
    };

    const addFooter = (pageNum: number, totalPages: number) => {
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text(`Sahifa ${pageNum} / ${totalPages}`, pageWidth / 2, pageHeight - margin / 2, { align: 'center' });
        doc.setTextColor(0);
    };

    const addNewPage = () => {
        addFooter(doc.getCurrentPageInfo().pageNumber, documentParts.length);
        doc.addPage();
        y = margin + 5;
        addHeader(doc.getCurrentPageInfo().pageNumber);
    };

    const checkY = (requiredHeight: number) => {
        if (y + requiredHeight > pageHeight - margin) {
            addNewPage();
        }
    };
    
    const renderText = (text: string, options: { bold?: boolean; size?: number; align?: 'left' | 'center' | 'right'; indent?: number; yOffset?: number; } = {}) => {
        const { bold = false, size = 10, align = 'left', indent = 0, yOffset = 0 } = options;
        
        doc.setFont('Inter', bold ? 'bold' : 'normal');
        doc.setFontSize(size);
        
        const splitText = doc.splitTextToSize(text, usableWidth - indent);
        checkY(splitText.length * (size * 0.35) + yOffset);
        
        y += yOffset;
        
        let x = margin + indent;
        if (align === 'center') x = pageWidth / 2;
        if (align === 'right') x = pageWidth - margin;
        
        doc.text(splitText, x, y, { align });
        y += splitText.length * (size * 0.35);
    };

    documentParts.forEach((part, index) => {
        if (index > 0) addNewPage();
        addHeader(doc.getCurrentPageInfo().pageNumber);

        const lines = part.trim().split('\n');

        for (let i = 0; i < lines.length; i++) {
            let line = lines[i].trim();
            if (!line) { y += 3; continue; }

            const centerBoldMatch = line.match(/<center><b>(.*?)<\/b><\/center>/);
            if (centerBoldMatch) {
                renderText(centerBoldMatch[1], { align: 'center', bold: true, size: 14, yOffset: 5 });
                y += 5;
                continue;
            }

            const boldMatch = line.match(/<b>(.*?)<\/b>/);
            if (boldMatch) {
                renderText(boldMatch[1], { bold: true, size: 11, yOffset: 4 });
                continue;
            }

            const leftRightMatch = line.match(/<leftright>(.*?)<i>(.*?)<\/i><\/leftright>/);
            if (leftRightMatch) {
                checkY(10);
                doc.setFontSize(10);
                doc.text(leftRightMatch[1], margin, y);
                doc.text(leftRightMatch[2], pageWidth - margin, y, { align: 'right' });
                y += 10;
                continue;
            }

            const rightMatch = line.match(/<right>(.*?)<\/right>/);
            if (rightMatch) {
                renderText(rightMatch[1], { align: 'right' });
                y += 2;
                continue;
            }
            
            const signatureBlockMatch = line.match(/<signature_block>/);
            if(signatureBlockMatch) {
                y += 20;
                const content = line.replace(/<\/?signature_block>/g, '').trim();
                renderText(content, { align: 'right' });
                y += 5;
                continue;
            }

            const partiesMatch = line.match(/<parties>/);
            if (partiesMatch) {
                const partiesEndIndex = lines.findIndex((l, idx) => idx > i && l.includes('</parties>'));
                const partiesBlock = lines.slice(i, partiesEndIndex + 1).join('\n');
                i = partiesEndIndex;

                const partyContentRegex = /<party title="([^"]+)">([\s\S]*?)<\/party>/g;
                let match;
                const partiesData = [];
                while ((match = partyContentRegex.exec(partiesBlock)) !== null) {
                    partiesData.push({ title: match[1], content: match[2].trim() });
                }
                
                if (partiesData.length === 2) {
                    const startY = y;
                    const col1X = margin;
                    const col2X = pageWidth / 2 + 5;
                    const colWidth = usableWidth / 2 - 5;
                    
                    const renderParty = (party: {title: string, content: string}, x: number, startY: number): number => {
                        let currentY = startY;
                        doc.setFont('Inter', 'bold');
                        doc.setFontSize(10);
                        doc.text(party.title, x, currentY);
                        currentY += 7;
                        
                        doc.setFont('Inter', 'normal');
                        const signatureRegex = /<signature>([\s\S]*)<\/signature>/;
                        const sigMatch = party.content.match(signatureRegex);
                        let mainContent = party.content;
                        let sigContent = '';

                        if (sigMatch) {
                            mainContent = party.content.replace(signatureRegex, '').trim();
                            sigContent = sigMatch[1].trim();
                        }

                        const mainLines = doc.splitTextToSize(mainContent, colWidth);
                        doc.text(mainLines, x, currentY);
                        currentY += mainLines.length * 5 + 2;

                        if (sigContent) {
                            currentY += 5;
                            const sigLines = doc.splitTextToSize(sigContent, colWidth);
                             doc.setFontSize(9);
                             doc.setTextColor(80);
                            doc.text(sigLines, x, currentY);
                            currentY += sigLines.length * 4.5;
                             doc.setFontSize(10);
                             doc.setTextColor(0);
                        }
                        return currentY;
                    };

                    const y1 = renderParty(partiesData[0], col1X, startY);
                    const y2 = renderParty(partiesData[1], col2X, startY);
                    
                    y = Math.max(y1, y2);
                }
                continue;
            }

            renderText(line, { indent: line.startsWith('-') || line.match(/^\d+\.\d+/) ? 5 : 0, yOffset: 1 });
        }
    });

    addFooter(doc.getCurrentPageInfo().pageNumber, documentParts.length);

    if (loan.qrCodeDataUrl) {
        doc.setPage(1);
        const qrCodeSize = 30;
        const qrCodeY = pageHeight - margin - qrCodeSize - 5;
        const qrCodeX = pageWidth - margin - qrCodeSize;
        doc.addImage(loan.qrCodeDataUrl, 'PNG', qrCodeX, qrCodeY, qrCodeSize, qrCodeSize);
        doc.setFontSize(7);
        doc.text('Hujjatni tasdiqlash uchun QR-kod', qrCodeX + qrCodeSize / 2, qrCodeY - 2, { align: 'center' });
    }

    doc.save(`Shartnoma_va_Tilxat-${loan.id}.pdf`);
  };

  const handleMarkAsPaidClick = () => {
    setIsPasswordPromptVisible(true);
  };

  const handlePasswordCancel = () => {
    setIsPasswordPromptVisible(false);
    setPasswordInput('');
    setPasswordError('');
  };

  const handlePasswordConfirm = () => {
    if (passwordInput === currentUser.password) {
      onMarkAsPaid(loan.id);
      handlePasswordCancel();
    } else {
      setPasswordError("Parol noto'g'ri. Iltimos, qayta urinib ko'ring.");
    }
  };

  const isLender = currentUser.id === loan.lender?.id;

  const PasswordPrompt = () => (
    <div className="absolute inset-0 z-20 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={handlePasswordCancel}>
        <div className="glassmorphism w-full max-w-sm rounded-2xl shadow-2xl p-6 text-center border border-white/10 fade-in-up" onClick={(e) => e.stopPropagation()}>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-cyan-500/20">
                <KeyIcon className="h-6 w-6 text-cyan-300" aria-hidden="true" />
            </div>
            <h3 className="text-xl font-bold text-white mt-4">Harakatni tasdiqlang</h3>
            <p className="text-sm text-gray-300 mt-2">
                Ushbu qarz to'langanini tasdiqlash uchun parolingizni kiriting.
            </p>
            <div className="mt-5">
                <input
                    type="password"
                    value={passwordInput}
                    onChange={(e) => {
                      setPasswordInput(e.target.value);
                      setPasswordError(''); // Clear error on type
                    }}
                    onKeyDown={(e) => e.key === 'Enter' && handlePasswordConfirm()}
                    placeholder="Parolni kiriting"
                    className="block w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#1a2035] focus:ring-cyan-400 sm:text-sm transition-all text-center"
                    autoFocus
                />
                {passwordError && <p className="text-red-400 text-xs mt-2">{passwordError}</p>}
            </div>
            <div className="mt-6 flex gap-3">
                <button
                    type="button"
                    onClick={handlePasswordCancel}
                    className="w-full flex justify-center items-center py-2.5 px-4 rounded-lg shadow-lg text-sm font-semibold bg-white/10 text-gray-300 hover:bg-white/20 transition-colors"
                >
                    Bekor qilish
                </button>
                <button
                    type="button"
                    onClick={handlePasswordConfirm}
                    className="w-full flex justify-center items-center py-2.5 px-4 rounded-lg shadow-lg text-sm font-semibold text-white accent-gradient-bg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#1a2035] focus:ring-cyan-400"
                >
                    Tasdiqlash
                </button>
            </div>
        </div>
    </div>
  );

  return (
    <div className={`fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 modal-enter ${animationClass}`} aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm modal-backdrop" onClick={onClose}></div>
      
      <div className="relative glassmorphism w-full sm:max-w-4xl h-full sm:h-auto sm:max-h-[90vh] rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col modal-content">
        {isPasswordPromptVisible && <PasswordPrompt />}
        <div className="flex-shrink-0 flex items-center justify-between p-4 sm:p-5 border-b border-white/10">
          <div className="flex items-center space-x-3">
             <div className="p-2 rounded-lg bg-white/10">
                <BriefcaseIcon className="h-6 w-6 accent-gradient-text" />
            </div>
            <div>
              <h2 id="modal-title" className="text-xl font-bold text-white">Shartnoma #{loan.id}</h2>
              <p className="text-sm text-gray-400">Tafsilotlar va hisob tarixi</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-full text-gray-400 hover:bg-white/10 hover:text-white transition-colors">
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>
        
        <div className="flex-grow overflow-y-auto p-3 sm:p-6 space-y-8">

            {isLender && loan.status === LoanStatus.OVERDUE && (
                <div className="bg-red-900/40 border border-red-500/30 p-4 rounded-lg flex items-start space-x-3">
                    <ScaleIcon className="w-8 h-8 text-red-300 mt-0.5 flex-shrink-0" />
                    <div>
                        <h4 className="font-bold text-red-200">Huquqiy Yordam Kerakmi?</h4>
                        <p className="text-sm text-red-200 mt-1">
                           Ushbu qarzning muddati o'tgan. Qarzni qonuniy yo'l bilan undirish uchun Boshqaruv panelidagi <span className="font-bold">"Yuristlar"</span> bo'limiga o'tib, professional yordam olishingiz yoki avtomatik tarzda da'vo arizasi shakllantirishingiz mumkin.
                        </p>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 text-center">
                <div className="bg-white/5 rounded-lg p-3">
                    <p className="text-xs text-gray-400">Summasi</p>
                    <p className="font-bold text-white text-lg">
                        {loan.currency === 'USD' ? '$' : ''}{loan.amount.toLocaleString(loan.currency === 'USD' ? 'en-US' : 'uz-UZ')}{loan.currency === 'UZS' ? ' so\'m' : ''}
                    </p>
                    {loan.currency === 'USD' && loan.exchangeRate && (
                        <p className="text-xs text-gray-400 mt-1">Kurs: 1$ = {loan.exchangeRate.toLocaleString('uz-UZ')} so'm</p>
                    )}
                </div>
                 <div className="bg-white/5 rounded-lg p-3">
                    <p className="text-xs text-gray-400">Muddati</p>
                    <p className="font-bold text-white text-lg">{loan.term} oy</p>
                </div>
                 <div className="bg-white/5 rounded-lg p-3">
                    <p className="text-xs text-gray-400">Holati</p>
                    <p className={`font-bold text-lg ${text}`}>{name}</p>
                </div>
            </div>

            <div>
                <h3 className="text-lg font-semibold text-white mb-3 flex items-center"><ClipboardDocumentListIcon className="w-5 h-5 mr-2 text-cyan-400"/>Qarz Maqsadi</h3>
                <div className="bg-white/5 p-4 rounded-lg">
                    <p className="text-gray-200">{loan.purpose}</p>
                </div>
            </div>

            <div className="bg-blue-900/40 border border-blue-500/30 p-4 rounded-lg flex items-start space-x-3">
                <InformationCircleIcon className="w-6 h-6 text-blue-400 mt-0.5 flex-shrink-0" />
                <div>
                    <h4 className="font-bold text-blue-200">Yuridik Eslatma</h4>
                    <p className="text-sm text-blue-200 mt-1">
                       Ushbu platforma tomonlar o'rtasida shartnoma tuzish va dalillarni qayd etish uchun vosita hisoblanadi. Moliyaviy operatsiyalar va kelishmovchiliklarni hal qilish to'liq tomonlarning o'z mas'uliyatida. Har qanday nizo O'zbekiston Respublikasi qonunchiligiga muvofiq hal etiladi.
                    </p>
                </div>
            </div>

            <div>
                <h3 className="text-lg font-semibold text-white mb-3 flex items-center"><UsersIcon className="w-5 h-5 mr-2 text-cyan-400"/>Tomonlar</h3>
                <div className="flex flex-col md:flex-row gap-4">
                    <UserCard user={loan.borrower} role="Qarz oluvchi" />
                    {loan.lender && <UserCard user={loan.lender} role="Qarz beruvchi" />}
                </div>
            </div>

            {loan.witnesses && loan.witnesses.length > 0 && (
                <div>
                    <h3 className="text-lg font-semibold text-white mb-3 flex items-center"><UsersIcon className="w-5 h-5 mr-2 text-cyan-400"/>Guvohlar</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {loan.witnesses.map(witness => (
                            <div key={witness.id} className="bg-white/5 p-4 rounded-lg">
                                <p className="font-bold text-white">{witness.name}</p>
                                <span className="text-gray-300 text-xs">ID: {witness.id}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

             <div>
                <div className="flex justify-between items-center mb-2">
                    <h3 className="text-lg font-semibold text-white flex items-center"><PaperClipIcon className="w-5 h-5 mr-2 text-cyan-400"/>Dalillar va Faktlar</h3>
                    <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*,video/*,.pdf,.doc,.docx"/>
                    <button
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isUploading}
                        className="flex items-center text-cyan-400 font-semibold hover:text-cyan-300 transition-colors text-sm py-1.5 px-3 rounded-md hover:bg-white/10 disabled:opacity-50"
                    >
                        {isUploading ? 'Yuklanmoqda...' : <><PaperClipIcon className="w-4 h-4 mr-1.5"/> Dalil yuklash</>}
                    </button>
                </div>
                 <p className="text-xs text-gray-400 mb-3">
                    Maslahat: Pul o'tkazmasi kvitansiyasi kabi moliyaviy operatsiyani tasdiqlovchi hujjatlarni yuklang.
                </p>
                
                {loan.evidence && loan.evidence.length > 0 ? (
                    <div className="space-y-2">
                        {loan.evidence.map((file, index) => {
                            const uploader = allUsers.find(u => u.id === file.uploaderId);
                            return (
                                <a href={file.dataUrl} target="_blank" rel="noopener noreferrer" key={index} className="bg-white/5 p-3 rounded-lg flex items-center justify-between hover:bg-white/10 transition-colors duration-200">
                                    <div className="flex items-center space-x-3">
                                        {getFileIcon(file.type)}
                                        <div>
                                            <p className="font-medium text-gray-200 text-sm">{file.name}</p>
                                            <p className="text-xs text-gray-400">Yuklovchi: {uploader?.name || 'Noma\'lum'}</p>
                                        </div>
                                    </div>
                                    <span className="text-xs font-semibold text-cyan-400">Ko'rish</span>
                                </a>
                            );
                        })}
                    </div>
                 ) : (
                    <div className="text-center py-6 px-4 border-2 border-dashed border-white/10 rounded-lg">
                        <p className="text-sm text-gray-400">Hozircha dalillar yuklanmagan.</p>
                    </div>
                )}
            </div>

            {(loan.status === LoanStatus.ACTIVE || loan.status === LoanStatus.PAID || loan.status === LoanStatus.OVERDUE) && loan.lender && (
                 <div>
                    <h3 className="text-lg font-semibold text-white mb-3 flex items-center"><PencilSquareIcon className="w-5 h-5 mr-2 text-cyan-400"/>Raqamli Imzolar</h3>
                     <div className="bg-blue-900/40 border border-blue-500/30 p-3 rounded-lg flex items-start space-x-3 mb-4">
                        <InformationCircleIcon className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" />
                        <p className="text-sm text-blue-200">
                           Qarz beruvchi shartnomani tasdiqlagan vaqtda barcha tomonlarning roziligi tizim tomonidan avtomatik tarzda raqamli imzo sifatida qayd etiladi.
                        </p>
                    </div>
                    <div className="space-y-3">
                        <SignatureStatus name={loan.borrower.name} date={loan.borrowerSigned} />
                        <SignatureStatus name={loan.lender.name} date={loan.lenderSigned} />
                    </div>
                </div>
            )}
            
            {loan.legalDocument && (
                <div>
                    <div className="flex justify-between items-start mb-3">
                        <h3 className="text-lg font-semibold text-white flex items-center">
                            <ScaleIcon className="w-5 h-5 mr-2 text-cyan-400"/>Yuridik Hujjat
                        </h3>
                        {loan.qrCodeDataUrl && (
                            <div className="text-center flex-shrink-0 ml-4">
                                <img src={loan.qrCodeDataUrl} alt={`QR Code for Loan #${loan.id}`} className="w-24 h-24 rounded-lg bg-white p-1"/>
                                <p className="text-xs text-gray-400 mt-1">Hujjat QR-kodi</p>
                            </div>
                        )}
                    </div>
                    <div className="bg-white/5 p-4 rounded-lg max-h-60 overflow-y-auto whitespace-pre-wrap text-gray-300 text-sm font-mono">
                        {loan.legalDocument.replace(/<--newpage-->/g, '\n\n---\n\n')}
                    </div>
                </div>
            )}

            <div>
                 <h3 className="text-lg font-semibold text-white mb-4 flex items-center"><ClipboardDocumentListIcon className="w-5 h-5 mr-2 text-cyan-400"/>Hisob Tarixi</h3>
                 <div className="flow-root">
                    <ul className="-mb-8">
                        {loan.events.map((event, eventIdx) => (
                        <li key={event.date + eventIdx}>
                            <div className="relative pb-8">
                            {eventIdx !== loan.events.length - 1 ? (
                                <span className="absolute left-4 top-4 -ml-px h-full w-0.5 bg-white/10" aria-hidden="true"></span>
                            ) : null}
                            <div className="relative flex space-x-3 items-center">
                                <div>
                                <span className="h-8 w-8 rounded-full bg-cyan-500/20 flex items-center justify-center ring-4 ring-[#1a2035]">
                                    <CheckIcon className="h-5 w-5 text-cyan-400" aria-hidden="true" />
                                </span>
                                </div>
                                <div className="flex justify-between w-full">
                                    <p className="text-sm text-gray-300">{event.description}</p>
                                    <p className="text-sm text-gray-400">{new Date(event.date).toLocaleString('uz-UZ')}</p>
                                </div>
                            </div>
                            </div>
                        </li>
                        ))}
                    </ul>
                </div>
            </div>

            {loan.payments.length > 0 && (
                 <div>
                    <h3 className="text-lg font-semibold text-white mb-3 flex items-center"><BanknotesIcon className="w-5 h-5 mr-2 text-cyan-400"/>To'lovlar</h3>
                    <div className="overflow-x-auto hidden md:block">
                        <table className="min-w-full bg-white/5 rounded-lg">
                            <thead className="border-b border-white/10">
                                <tr>
                                    <th scope="col" className="py-3 px-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Sana</th>
                                    <th scope="col" className="py-3 px-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Tavsif</th>
                                    <th scope="col" className="py-3 px-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Tranzaksiya ID</th>
                                    <th scope="col" className="py-3 px-4 text-right text-xs font-medium text-gray-300 uppercase tracking-wider">Summa</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loan.payments.map((payment) => (
                                    <tr key={payment.id} className="border-b border-white/5">
                                        <td className="px-4 py-3 text-sm text-gray-400 whitespace-nowrap">{new Date(payment.date).toLocaleDateString('uz-UZ')}</td>
                                        <td className="px-4 py-3 text-sm text-gray-200">{payment.description}</td>
                                        <td className="px-4 py-3 text-sm text-gray-400 font-mono text-xs">{payment.id}</td>
                                        <td className="px-4 py-3 text-sm text-right font-semibold text-white whitespace-nowrap">{payment.amount.toLocaleString('uz-UZ')} so'm</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="space-y-3 md:hidden">
                        {loan.payments.map((payment) => (
                           <div key={payment.id} className="bg-white/5 p-3 rounded-lg text-sm">
                                <div className="flex justify-between items-center mb-2">
                                    <p className="font-semibold text-white">{payment.amount.toLocaleString('uz-UZ')} so'm</p>
                                    <p className="text-gray-400">{new Date(payment.date).toLocaleDateString('uz-UZ')}</p>
                                </div>
                                <p className="text-gray-200 mb-1">{payment.description}</p>
                                <p className="text-gray-500 font-mono text-xs">{payment.id}</p>
                           </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
         <div className="flex-shrink-0 p-4 sm:p-5 border-t border-white/10 bg-black/10 sm:rounded-b-2xl space-y-3">
            {isLender && loan.status === LoanStatus.AWAITING_APPROVAL && (
                <div className="flex flex-col sm:flex-row items-stretch gap-3">
                    <button
                        onClick={() => onLoanAction(loan.id, LoanStatus.DECLINED)}
                        className="w-full flex justify-center items-center py-3 px-4 rounded-lg shadow-lg text-sm font-semibold bg-red-500/20 text-red-300 hover:bg-red-500/30 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#0D1117] focus:ring-red-500"
                    >
                        <XMarkSolid className="w-5 h-5 mr-2"/>
                        Rad etish
                    </button>
                    <button
                        onClick={() => onLoanAction(loan.id, LoanStatus.ACTIVE)}
                        className="w-full flex justify-center items-center py-3 px-4 rounded-lg shadow-lg text-sm font-semibold bg-green-500/20 text-green-300 hover:bg-green-500/30 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#0D1117] focus:ring-green-500"
                    >
                        <CheckSolid className="w-5 h-5 mr-2"/>
                        Qabul qilish
                    </button>
                </div>
            )}

            {isLender && loan.status === LoanStatus.ACTIVE && (
                 <button
                    type="button"
                    onClick={handleMarkAsPaidClick}
                    className="w-full flex justify-center items-center py-3 px-4 rounded-lg shadow-lg text-sm font-semibold bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#0D1117] focus:ring-cyan-500"
                    >
                    <CheckCircleIcon className="w-5 h-5 mr-2"/>
                    Qarz qaytarildi deb belgilash
                </button>
            )}
            
            {(loan.status === LoanStatus.ACTIVE || loan.status === LoanStatus.PAID || loan.status === LoanStatus.OVERDUE) && (
                <button
                    type="button"
                    onClick={handleDownloadPdf}
                    disabled={!loan.legalDocument}
                    className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-lg text-sm font-semibold text-white accent-gradient-bg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#0D1117] focus:ring-[#00f2fe] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <DocumentArrowDownIcon className="w-5 h-5 mr-2"/>
                    PDF shaklda yuklab olish
                </button>
            )}
        </div>
      </div>
    </div>
  );
};

export default LoanDetailsModal;