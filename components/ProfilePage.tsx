import React, { useMemo, useState } from 'react';
import { type User, type Loan } from '../types';
import {
  UserCircleIcon,
  StarIcon,
  ShieldCheckIcon,
  CheckBadgeIcon,
  KeyIcon,
  ClipboardDocumentListIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  BanknotesIcon,
  ReceiptPercentIcon,
} from './icons/Icons';
import SummaryCard from './SummaryCard';
import { calculateDashboardStats } from '../utils/loanUtils';
import ChangePasswordModal from './ChangePasswordModal';
import { useLanguage } from '../contexts/LanguageContext';

interface ProfilePageProps {
  user: User;
  myLoans: Loan[];
  onUpdatePassword: (password: string) => boolean;
}

const ProfilePage: React.FC<ProfilePageProps> = ({ user, myLoans, onUpdatePassword }) => {
  const [isChangePasswordModalVisible, setIsChangePasswordModalVisible] = useState(false);
  const { t } = useLanguage();
  const stats = useMemo(() => calculateDashboardStats(myLoans, user.id), [myLoans, user.id]);

  const InfoRow: React.FC<{ icon: React.ReactNode, label: string, value?: string, verified?: boolean }> = ({ icon, label, value, verified }) => (
    <div className="flex items-center justify-between py-3 border-b border-white/10">
      <div className="flex items-center">
        <div className="w-5 h-5 mr-3 text-gray-400">{icon}</div>
        <span className="text-sm text-gray-300">{label}</span>
      </div>
      {value ? (
        <span className="text-sm font-semibold text-white">{value}</span>
      ) : (
        verified !== undefined && (
          <span className={`text-sm font-semibold ${verified ? 'text-green-400' : 'text-red-400'}`}>
            {verified ? t('verified') : t('notVerified')}
          </span>
        )
      )}
    </div>
  );

  return (
    <>
      <div className="fade-in h-full flex flex-col">
        <div className="flex-grow overflow-y-auto no-scrollbar">
          <div className="max-w-4xl mx-auto">
             <div className="text-center mb-10">
                <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">{t('myProfile')}</h1>
                <p className="mt-3 text-sm sm:text-base text-gray-400 max-w-md mx-auto">
                    {t('profileSubtitle')}
                </p>
            </div>
            <div className="glassmorphism p-6 sm:p-8 rounded-2xl shadow-2xl fade-in-up">
              <div className="flex flex-col sm:flex-row items-center gap-6">
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-white/10 flex items-center justify-center ring-4 ring-white/10 flex-shrink-0">
                  <UserCircleIcon className="h-16 w-16 sm:h-20 sm:w-20 text-gray-300" />
                </div>
                <div className="text-center sm:text-left">
                  <h2 className="text-2xl sm:text-3xl font-bold text-white">{user.name}</h2>
                  <p className="text-gray-400 mt-1">ID: {user.id}</p>
                  <div className="flex items-center justify-center sm:justify-start text-sm mt-3 space-x-4">
                    <div className="flex items-center text-amber-400">
                      <StarIcon className="w-4 h-4 mr-1.5" />
                      <span className="font-semibold">{t('ratingLabel')}: {user.rating}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-8 border-t border-white/10 pt-6">
                <h3 className="text-lg font-semibold text-white mb-2">{t('personalInfo')}</h3>
                <div className="space-y-1">
                  <InfoRow icon={<KeyIcon />} label="PINFL" value={user.pinfl || t('notSet')} />
                  <InfoRow icon={<ClipboardDocumentListIcon />} label={t('passportData')} value={user.passData || t('notSet')} />
                  <InfoRow icon={<ShieldCheckIcon />} label={t('passportStatus')} verified={user.passportVerified} />
                  <InfoRow icon={<CheckBadgeIcon />} label={t('addressStatus')} verified={user.addressVerified} />
                </div>
              </div>
               <div className="mt-8 border-t border-white/10 pt-6">
                 <h3 className="text-lg font-semibold text-white mb-4">{t('security')}</h3>
                  <button
                      onClick={() => setIsChangePasswordModalVisible(true)}
                      className="w-full sm:w-auto flex justify-center items-center py-2.5 px-5 border border-white/20 rounded-lg shadow-lg text-sm font-semibold text-white bg-white/10 hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#1a2035] focus:ring-cyan-400 transition-all"
                  >
                      <KeyIcon className="w-5 h-5 mr-2" />
                      {t('changePassword')}
                  </button>
              </div>
            </div>
            
            <h3 className="text-2xl font-bold text-white mt-10 mb-6 fade-in-up" style={{animationDelay: '100ms'}}>{t('statistics')}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                <div className="fade-in-up" style={{animationDelay: '200ms'}}><SummaryCard 
                    title={t('statTotalLent')}
                    value={`${stats.totalLent.toLocaleString('uz-UZ')} ${t('currencyUzs')}`}
                    icon={<ArrowTrendingUpIcon className="w-6 h-6 text-green-400" />}
                /></div>
                <div className="fade-in-up" style={{animationDelay: '300ms'}}><SummaryCard 
                    title={t('statTotalBorrowed')}
                    value={`${stats.totalBorrowed.toLocaleString('uz-UZ')} ${t('currencyUzs')}`}
                    icon={<ArrowTrendingDownIcon className="w-6 h-6 text-red-400" />}
                /></div>
                <div className="fade-in-up" style={{animationDelay: '400ms'}}><SummaryCard 
                    title={t('statActiveLoans')}
                    value={stats.activeLoanCount.toString()}
                    icon={<BanknotesIcon className="w-6 h-6 text-cyan-400" />}
                /></div>
                <div className="fade-in-up" style={{animationDelay: '500ms'}}><SummaryCard 
                    title={t('statRepaymentRate')}
                    value={`${stats.repaymentRate}%`}
                    icon={<ReceiptPercentIcon className="w-6 h-6 text-amber-400" />}
                /></div>
            </div>
          </div>
        </div>
      </div>
       {isChangePasswordModalVisible && (
          <ChangePasswordModal
              isVisible={isChangePasswordModalVisible}
              onClose={() => setIsChangePasswordModalVisible(false)}
              currentUser={user}
              onUpdatePassword={onUpdatePassword}
          />
      )}
    </>
  );
};

export default ProfilePage;