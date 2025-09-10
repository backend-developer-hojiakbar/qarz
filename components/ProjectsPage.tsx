import React from 'react';
import { ArrowTopRightOnSquareIcon, Squares2X2Icon } from './icons/Icons';
import { useLanguage } from '../contexts/LanguageContext';

const projects = [
  { name: 'qurilish.cdcgroup.uz', url: 'https://qurilish.cdcgroup.uz' },
  { name: 'calcprint.cdcgroup.uz', url: 'https://calcprint.cdcgroup.uz' },
  { name: 'florix.uz', url: 'https://florix.uz' },
  { name: 'aidoktor.uz', url: 'https://aidoktor.uz' },
  { name: 'lms.cdcgroup.uz', url: 'https://lms.cdcgroup.uz' },
  { name: 'pos.cdcgroup.uz', url: 'https://pos.cdcgroup.uz' },
];

const partners = [
  'CraDev company',
  'HayatBank',
  'IDCHORVA',
  'SmartUylar',
  'ArduShop',
];

const PartnerMarquee = () => (
    <div className="relative w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,white_10%,white_90%,transparent)]">
        <div className="flex w-max animate-[scroll_40s_linear_infinite]">
            {[...partners, ...partners].map((partner, index) => (
                 <div key={index} className="px-12 py-4 whitespace-nowrap">
                    <span className="text-xl sm:text-2xl font-bold text-gray-400 tracking-wider">
                        {partner}
                    </span>
                </div>
            ))}
        </div>
    </div>
);


const ProjectsPage: React.FC = () => {
  const { t } = useLanguage();
  return (
    <div className="fade-in">
        <div className="text-center mb-10">
            <div className="inline-block bg-white/10 p-4 rounded-2xl">
                <Squares2X2Icon className="w-10 h-10 text-white accent-gradient-text"/>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight mt-4">{t('projectsTitle')}</h1>
            <p className="mt-3 text-sm sm:text-base text-gray-400 max-w-2xl mx-auto">
                {t('projectsSubtitle')}
            </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project, index) => (
                <a 
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    key={project.name}
                    className="glassmorphism p-6 rounded-2xl flex justify-between items-center group hover:border-cyan-400/30 border border-transparent transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-cyan-500/10 fade-in-up"
                    style={{ animationDelay: `${index * 100}ms` }}
                >
                    <span className="font-semibold text-white group-hover:accent-gradient-text transition-colors">{project.name}</span>
                    <ArrowTopRightOnSquareIcon className="w-5 h-5 text-gray-400 group-hover:text-cyan-400 transition-colors"/>
                </a>
            ))}
        </div>
        
        <div className="mt-16">
            <h2 className="text-2xl font-bold text-white text-center mb-8">{t('ourPartners')}</h2>
            <div className="glassmorphism rounded-2xl p-4">
                 <PartnerMarquee />
            </div>
        </div>
    </div>
  );
};

export default ProjectsPage;