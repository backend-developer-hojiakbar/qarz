import React, { useState, useMemo, useEffect } from 'react';
import QRCode from 'qrcode';
import { LoanStatus, type User, type Loan, type EvidenceFile, type LoanEvent } from './types';
import Header from './components/Header';
import DashboardPage from './components/DashboardPage';
import LoanDetailsModal from './components/LoanDetailsModal';
import { MOCK_LOANS } from './mockData';
import ProfilePage from './components/ProfilePage';
import LoanRequestPage from './components/LoanRequestPage';
import LawyersPage from './components/LawyersPage';
import BottomNavBar from './components/BottomNavBar';
import ProjectsPage from './components/ProjectsPage';

interface MainAppProps {
    user: User;
    onLogout: () => void;
    allUsersProp: User[];
    onUpdatePassword: (password: string) => boolean;
}

export type View = 'dashboard' | 'request' | 'lawyers' | 'profile' | 'projects';

export default function MainApp({ user, onLogout, allUsersProp, onUpdatePassword }: MainAppProps) {
  const [loans, setLoans] = useState<Loan[]>(MOCK_LOANS);
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [currentView, setCurrentView] = useState<View>('dashboard');

  useEffect(() => {
    if (selectedLoan) {
      setIsModalVisible(true);
    } else {
      setIsModalVisible(false);
    }
  }, [selectedLoan]);

  const generateLegalDocument = (loan: Loan): string => {
      if (!loan.lender) return "Qarz beruvchi tanlanmagan.";
      
      const requestDate = new Date(loan.requestDate).toLocaleDateString('uz-UZ', { day: '2-digit', month: '2-digit', year: 'numeric' });
      const dueDate = new Date(loan.dueDate).toLocaleDateString('uz-UZ', { day: '2-digit', month: '2-digit', year: 'numeric' });
      const fundingDate = loan.fundingDate ? new Date(loan.fundingDate).toLocaleDateString('uz-UZ', { day: '2-digit', month: '2-digit', year: 'numeric' }) : requestDate;

      const lenderSignedDate = loan.lenderSigned ? new Date(loan.lenderSigned).toLocaleString('uz-UZ') : 'imzolanmagan';
      const borrowerSignedDate = loan.borrowerSigned ? new Date(loan.borrowerSigned).toLocaleString('uz-UZ') : 'imzolanmagan';
      
      const amountString = loan.currency === 'USD'
        ? `${loan.amount.toLocaleString('en-US')} AQSH dollari`
        : `${loan.amount.toLocaleString('uz-UZ')} so'm`;
      
      const exchangeInfo = loan.currency === 'USD' && loan.exchangeRate 
        ? `\n(Shartnoma tuzilgan sanadagi O'zR Markaziy Banki kursi bo'yicha ekvivalenti: ${(loan.amount * loan.exchangeRate).toLocaleString('uz-UZ')} so'm)` 
        : '';

      const shartnomaText = `
<center><b>QARZ SHARTNOMASI №${loan.id}</b></center>

<leftright>Toshkent sh.<i>${fundingDate} y.</i></leftright>

Bundan buyon matnda “Qarz Beruvchi” deb yuritiluvchi, O'zbekiston Respublikasi fuqarosi ${loan.lender.name} (pasport ${loan.lender.passData || 'N/A'}, JSHSHIR: ${loan.lender.pinfl || 'N/A'}), bir tomondan, va
bundan buyon matnda “Qarz Oluvchi” deb yuritiluvchi, O'zbekiston Respublikasi fuqarosi ${loan.borrower.name} (pasport ${loan.borrower.passData || 'N/A'}, JSHSHIR: ${loan.borrower.pinfl || 'N/A'}), ikkinchi tomondan, birgalikda “Tomonlar” deb ataladilar, ushbu shartnomani (“Shartnoma”) quyidagilar to‘g‘risida tuzdilar:

<b>1. SHARTNOMA PREDMETI</b>
1.1. Mazkur Shartnomaga asosan, Qarz Beruvchi Qarz Oluvchiga ${amountString} miqdordagi pul mablag'larini mulk sifatida berish, Qarz Oluvchi esa olingan qarz summasini Shartnomada belgilangan muddatda va tartibda to'liq qaytarish majburiyatini oladi.${exchangeInfo}
1.2. Qarz maqsadi: ${loan.purpose}.
1.3. Qarz quyidagi shartlar asosida beriladi:
    - Qarz muddati: ${loan.term} oy.
    - Foiz stavkasi: 0% (foizsiz).
    - Penya va jarimalar: Ko'zda tutilmagan.
1.4. Qarzni to'liq qaytarishning oxirgi sanasi: ${dueDate} y.

<b>2. HISOB-KITOB TARTIBI</b>
2.1. Qarz summasi Qarz Beruvchi tomonidan Qarz Oluvchiga ushbu Shartnoma "Qarzdorlik Platformasi" orqali ikkala Tomon tomonidan tasdiqlanganidan so'ng, Tomonlarning o'zaro kelishuviga binoan, naqd yoki naqdsiz shaklda mustaqil ravishda taqdim etiladi.
2.2. Qarz Oluvchi qarzning asosiy summasini 1.4-bandda ko'rsatilgan sanadan kechiktirmay to'liq hajmda Qarz Beruvchiga qaytaradi.
2.3. Qarz Oluvchi qarzni muddatidan oldin qaytarish huquqiga ega, bu haqda Qarz Beruvchini oldindan xabardor qilgan holda.

<b>3. TOMONLARNING HUQUQ VA MAJBURIYATLARI</b>
3.1. Qarz Beruvchining huquqlari:
    a) Qarz Oluvchidan qarz summasini o'z vaqtida va to'liq qaytarilishini talab qilish.
    b) Qarz Oluvchi o'z majburiyatlarini bajarmagan taqdirda, o'z huquqlarini himoya qilish uchun qonunda belgilangan tartibda sudga murojaat qilish.
3.2. Qarz Beruvchining majburiyatlari:
    a) Qarz summasini Shartnoma shartlariga muvofiq Qarz Oluvchiga taqdim etish.
3.3. Qarz Oluvchining huquqlari:
    a) Qarz summasini Shartnomada ko'rsatilgan tartibda olish.
    b) Qarzni muddatidan oldin qaytarish.
3.4. Qarz Oluvchining majburiyatlari:
    a) Olingan qarz summasini Shartnomada belgilangan muddatda, tartibda va to'liq hajmda qaytarish.
    b) Pasport ma'lumotlari, yashash joyi yoki telefon raqami o'zgargan taqdirda, 3 (uch) ish kuni ichida Qarz Beruvchini xabardor qilish.

<b>4. TOMONLARNING JAVOBGARLIGI</b>
4.1. Tomonlar Shartnoma bo'yicha o'z majburiyatlarini bajarmagan yoki lozim darajada bajarmagan taqdirda, O'zbekiston Respublikasining amaldagi qonunchiligiga muvofiq javobgar bo'ladilar.
4.2. Qarz Oluvchi qarzni 1.4-bandda belgilangan muddatda qaytarmasa, Qarz Beruvchi qarzni majburiy undirish uchun sudga da'vo arizasi bilan murojaat qilish huquqiga ega bo'ladi.

<b>5. NIZOLARNI HAL ETISH</b>
5.1. Ushbu Shartnoma yuzasidan kelib chiqadigan barcha nizo va kelishmovchiliklar Tomonlar o'rtasida o'zaro muzokaralar yo'li bilan hal etiladi.
5.2. Muzokaralar yo'li bilan kelishuvga erishilmagan taqdirda, nizolar O'zbekiston Respublikasining amaldagi qonunchiligi bilan belgilangan tartibda fuqarolik ishlari bo'yicha sud orqali hal etiladi.

<b>6. YAKUNIY QOIDALAR</b>
6.1. Ushbu Shartnoma elektron shaklda tuzilgan bo'lib, Tomonlar tomonidan "Qarzdorlik Platformasi" orqali tasdiqlangan va O'zbekiston Respublikasi Fuqarolik Kodeksining 105-107-moddalariga asosan oddiy yozma shakldagi hujjat bilan bir xil yuridik kuchga ega.
6.2. Shartnoma Tomonlar uni platforma orqali tasdiqlagan paytdan e'tiboran kuchga kiradi va barcha majburiyatlar to'liq bajarilgunga qadar amal qiladi.
6.3. Platforma faqat Tomonlar o'rtasida vositachi ekanligini, pul o'tkazmalari, qarzni qaytarish jarayoni va yuzaga kelishi mumkin bo'lgan nizolar uchun javobgar emasligini Tomonlar to'liq tushunadilar va qabul qiladilar.

<b>7. TOMONLARNING REKVIZITLARI VA IMZOLARI</b>
<parties>
  <party title="QARZ BERUVCHI:">
    F.I.SH.: ${loan.lender.name}
    Pasport: ${loan.lender.passData || 'N/A'}
    JSHSHIR: ${loan.lender.pinfl || 'N/A'}
    Platforma ID: ${loan.lender.id}

    <signature>
    Platforma orqali elektron imzo bilan tasdiqlangan.
    Sana: ${lenderSignedDate}
    </signature>
  </party>
  <party title="QARZ OLUVCHI:">
    F.I.SH.: ${loan.borrower.name}
    Pasport: ${loan.borrower.passData || 'N/A'}
    JSHSHIR: ${loan.borrower.pinfl || 'N/A'}
    Platforma ID: ${loan.borrower.id}

    <signature>
    Platforma orqali elektron imzo bilan tasdiqlangan.
    Sana: ${borrowerSignedDate}
    </signature>
  </party>
</parties>
      `;

      let witnessText = '';
      if (loan.witnesses && loan.witnesses.length > 0) {
          witnessText = `
<--newpage-->
<center><b>GUVOHLARNING TASDIG'I</b></center>

Biz, quyida imzolarini qo'ygan shaxslar, ${loan.lender.name} ("Qarz Beruvchi") va ${loan.borrower.name} ("Qarz Oluvchi") o'rtasida ${fundingDate} y. kuni tuzilgan №${loan.id} sonli Qarz Shartnomasi bo'yicha qarz oldi-berdi operatsiyasining guvohi bo'lganligimizni va uning barcha shartlaridan xabardor ekanligimizni tasdiqlaymiz.

<b>GUVOHLAR:</b>
${loan.witnesses.map((w, i) => `
<b>${i + 1}. F.I.SH.: ${w.name}</b>
   Pasport ma'lumotlari: ${w.passData || 'N/A'}
   JSHSHIR: ${w.pinfl || 'N/A'}
   Platforma ID: ${w.id}
   <right>Imzo: _________________________ (Elektron tasdiqlangan)</right>
`).join('\n')}
`;
      }

      const tilxatText = `
<--newpage-->
<center><b>TILXAT</b></center>

<leftright>Toshkent sh.<i>${fundingDate} y.</i></leftright>

Men, O'zbekiston Respublikasi fuqarosi ${loan.borrower.name} (pasport ${loan.borrower.passData || 'N/A'}, JSHSHIR: ${loan.borrower.pinfl || 'N/A'}), ushbu tilxat orqali fuqaro ${loan.lender.name} (pasport ${loan.lender.passData || 'N/A'}, JSHSHIR: ${loan.lender.pinfl || 'N/A'})dan ${amountString} miqdoridagi pul mablag'ini №${loan.id} sonli Qarz Shartnomasiga asosan qarz sifatida olganligimni tasdiqlayman.${exchangeInfo}

Ushbu qarz mablag'ini ${loan.term} oy muddati ichida, ya'ni ${dueDate} y. sanasidan kechiktirmasdan to'liq qaytarib berish majburiyatini o'z zimmamga olaman.

Qarz mablag'i o'z vaqtida qaytarilmagan taqdirda, O'zbekiston Respublikasi qonunchiligida belgilangan tartibda javobgarlikka tortilishimga to'liq roziman.

Mazkur tilxat tomonlarning o'zaro roziligi bilan, sog'lom aql va xotirada, hech qanday bosim va tazyiqlarsiz tuzildi. Tilxat matni bilan to'liq tanishib chiqdim va uning mazmun-mohiyatini tushundim.

<signature_block>
Qarz oluvchi: _________________________ / ${loan.borrower.name} /
</signature_block>
      `;

      return `${shartnomaText.trim()}\n\n${tilxatText.trim()}${witnessText.trim()}`.replace(/^ +/gm, '');
  };

  // This effect runs once on mount to process the initial mock data
  // and generate legal documents for loans that have placeholder text.
  useEffect(() => {
    const processInitialLoans = async () => {
      const updatedLoans = await Promise.all(
        loans.map(async (loan) => {
          // Check if the loan is in a state where a document should exist
          // and if it currently has the placeholder text.
          if (
            (loan.status === LoanStatus.ACTIVE || loan.status === LoanStatus.OVERDUE || loan.status === LoanStatus.PAID) &&
            loan.lender && // A lender must exist to generate a proper document
            loan.legalDocument && loan.legalDocument.includes('...')
          ) {
            const legalDoc = generateLegalDocument(loan);
            
            let qrCodeDataUrl = loan.qrCodeDataUrl;
            // Generate QR code if it doesn't exist
            if (!qrCodeDataUrl) {
              const qrCodeContent = `Shartnoma ID: ${loan.id}\nQarz oluvchi: ${loan.borrower.name} (PINFL: ${loan.borrower.pinfl})\nQarz beruvchi: ${loan.lender.name} (PINFL: ${loan.lender.pinfl})\nSumma: ${loan.amount} ${loan.currency}\nSana: ${new Date(loan.fundingDate || loan.requestDate).toLocaleDateString('uz-UZ')}`;
              qrCodeDataUrl = await QRCode.toDataURL(qrCodeContent, { errorCorrectionLevel: 'H' });
            }
            
            return { ...loan, legalDocument: legalDoc, qrCodeDataUrl };
          }
          return loan;
        })
      );
      setLoans(updatedLoans);
    };

    processInitialLoans();
    // We only want this to run once to bootstrap the mock data.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  const handleCreateAgreement = (
    amount: number, 
    term: number, 
    lenderId: number,
    currency: 'UZS' | 'USD',
    exchangeRate: number | undefined,
    witnessIds: number[],
    purpose: string
  ) => {
    const lender = allUsersProp.find(u => u.id === lenderId);
    if (!lender) {
        alert("Qarz beruvchi topilmadi!");
        return;
    }
    
    const witnesses = witnessIds
      .map(id => allUsersProp.find(u => u.id === id))
      .filter((u): u is User => !!u);

    const privateAgreement: Loan = {
      id: Math.max(...loans.map(l => l.id), 0) + 1,
      borrower: user,
      amount,
      term,
      currency,
      exchangeRate,
      witnesses,
      purpose,
      status: LoanStatus.AWAITING_APPROVAL,
      requestDate: new Date().toISOString(),
      dueDate: new Date(new Date().setMonth(new Date().getMonth() + term)).toISOString().split('T')[0],
      events: [{ date: new Date().toISOString(), description: 'Taklif yuborildi' }],
      payments: [],
      evidence: [],
      isPublic: false,
      lender,
    };
    setLoans(prevLoans => [privateAgreement, ...prevLoans]);
    setCurrentView('dashboard'); // Switch to dashboard to see the new request
  };
  
  const activateLoan = async (loan: Loan): Promise<Loan> => {
    if (!loan.lender) {
      console.error("Cannot activate loan without a lender.");
      return loan; 
    }
    const now = new Date().toISOString();

    const borrowerSignedDate = loan.requestDate;
    const lenderSignedDate = now;

    const loanForDocGeneration = {
      ...loan,
      borrowerSigned: borrowerSignedDate,
      lenderSigned: lenderSignedDate,
    };
    
    const legalDoc = generateLegalDocument(loanForDocGeneration);
    
    const qrCodeContent = `Shartnoma ID: ${loan.id}\nQarz oluvchi: ${loan.borrower.name} (PINFL: ${loan.borrower.pinfl})\nQarz beruvchi: ${loan.lender.name} (PINFL: ${loan.lender.pinfl})\nSumma: ${loan.amount} ${loan.currency}\nSana: ${new Date(now).toLocaleDateString('uz-UZ')}`;
    const qrCodeDataUrl = await QRCode.toDataURL(qrCodeContent, { errorCorrectionLevel: 'H' });

    const approvalEvent: LoanEvent = { date: now, description: `Shartnoma ${loan.lender.name} tomonidan tasdiqlandi` };
    const finalizationEvent: LoanEvent = { date: now, description: "Shartnoma kuchga kirdi" };

    return {
      ...loan,
      status: LoanStatus.ACTIVE,
      fundingDate: now.split('T')[0],
      borrowerSigned: borrowerSignedDate,
      lenderSigned: lenderSignedDate,
      events: [...loan.events, approvalEvent, finalizationEvent],
      legalDocument: legalDoc,
      qrCodeDataUrl: qrCodeDataUrl,
      isPublic: false,
    };
  };

  const handleLoanAction = async (loanId: number, newStatus: LoanStatus) => {
    const loanToUpdate = loans.find(l => l.id === loanId);
    if (!loanToUpdate) return;

    let updatedLoan: Loan | null = null;
    const now = new Date().toISOString();

    if (newStatus === LoanStatus.ACTIVE && loanToUpdate.status === LoanStatus.AWAITING_APPROVAL && loanToUpdate.lender) {
        if (user.id !== loanToUpdate.lender.id) {
             console.error("Unauthorized: Only the lender can approve the loan.");
             alert("Faqat qarz beruvchi shartnomani tasdiqlay oladi.");
             return;
        }
        updatedLoan = await activateLoan(loanToUpdate);
    } else if (newStatus === LoanStatus.DECLINED) {
        const declineEvent: LoanEvent = { date: now, description: "Shartnoma rad etildi" };
        updatedLoan = { ...loanToUpdate, status: newStatus, events: [...loanToUpdate.events, declineEvent] };
    }

    if (updatedLoan) {
        const finalUpdatedLoan = updatedLoan;
        setLoans(prevLoans => prevLoans.map(l => l.id === loanId ? finalUpdatedLoan : l));
        if (selectedLoan && selectedLoan.id === loanId) {
            setSelectedLoan(finalUpdatedLoan);
        }
    }
  };

  const handleAddEvidence = (loanId: number, file: EvidenceFile) => {
    const updateLoan = (loan: Loan) => {
        if (loan.id === loanId) {
            const newLoan = {
                ...loan,
                evidence: [...(loan.evidence || []), file],
            };
            return newLoan;
        }
        return loan;
    };

    setLoans(prevLoans => prevLoans.map(updateLoan));

    if (selectedLoan && selectedLoan.id === loanId) {
        setSelectedLoan(prevLoan => prevLoan ? updateLoan(prevLoan) : null);
    }
  };


  const handleMarkAsPaid = (loanId: number) => {
      setLoans(prevLoans => prevLoans.map(loan => {
          if (loan.id === loanId) {
              const paymentEvent: LoanEvent = {
                  date: new Date().toISOString(),
                  description: "Qarz to'liq qaytarildi",
              };
              const updatedLoan = { 
                  ...loan, 
                  status: LoanStatus.PAID,
                  events: [...loan.events, paymentEvent],
              };
              if (selectedLoan && selectedLoan.id === loanId) {
                setSelectedLoan(updatedLoan);
              }
              return updatedLoan;
          }
          return loan;
      }));
  };

  const myLoans = useMemo(() => {
    return [...loans]
      .filter(loan => !loan.isPublic && (loan.borrower.id === user.id || loan.lender?.id === user.id))
      .sort((a, b) => new Date(b.requestDate).getTime() - new Date(a.requestDate).getTime());
  }, [loans, user.id]);

  const renderContent = () => {
    switch(currentView) {
        case 'dashboard':
            return <DashboardPage 
                        user={user}
                        myLoans={myLoans}
                        onShowDetails={setSelectedLoan}
                    />;
        case 'request':
            return <LoanRequestPage 
                        user={user}
                        allUsers={allUsersProp}
                        onCreateAgreement={handleCreateAgreement}
                    />;
        case 'lawyers':
            return <LawyersPage user={user} myLoans={myLoans} />;
        case 'projects':
            return <ProjectsPage />;
        case 'profile':
            return <ProfilePage 
                        user={user}
                        myLoans={myLoans}
                        onUpdatePassword={onUpdatePassword}
                    />;
        default:
            return <DashboardPage user={user} myLoans={myLoans} onShowDetails={setSelectedLoan} />;
    }
  }

  return (
    <>
      <div className="h-screen flex flex-col">
        <Header user={user} onLogout={onLogout} onNavigateToProfile={() => setCurrentView('profile')} />
        <main className="container mx-auto p-3 sm:p-6 lg:p-8 flex-grow flex flex-col overflow-y-auto pb-24">
          {renderContent()}
        </main>
        <BottomNavBar activeView={currentView} onNavigate={setCurrentView} />
      </div>

      {selectedLoan && (
        <LoanDetailsModal 
          loan={selectedLoan} 
          onClose={() => setSelectedLoan(null)} 
          currentUser={user}
          allUsers={allUsersProp}
          isVisible={isModalVisible}
          onAddEvidence={handleAddEvidence}
          onLoanAction={handleLoanAction}
          onMarkAsPaid={handleMarkAsPaid}
        />
      )}
    </>
  );
}