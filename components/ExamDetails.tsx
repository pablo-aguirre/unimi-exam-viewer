import React from 'react';
import type { Appello } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

interface ExamDetailsProps {
    exam: Appello;
}

const CalendarIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
);

const ClockIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const UserIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
);

const InfoIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);


const ExamDetails: React.FC<ExamDetailsProps> = ({ exam }) => {
    const { language, t } = useLanguage();

    const prova = language === 'en' && exam.provaEng ? exam.provaEng : exam.prova;
    const tipoAppello = language === 'en' && exam.tipoAppelloEng ? exam.tipoAppelloEng : exam.tipoAppello;

    return (
        <div className="border-t border-gray-200 py-4">
            <h4 className="text-md font-semibold text-gray-800 mb-2">{exam.nomeAppello}</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2 text-sm text-gray-600">
                <div className="flex items-center">
                    <CalendarIcon />
                    <span>{t('date')}: <strong>{exam.dataStr}</strong></span>
                </div>
                <div className="flex items-center">
                    <ClockIcon />
                    <span>{t('time')}: <strong>{exam.ora}</strong></span>
                </div>
                <div className="flex items-center">
                    <InfoIcon />
                    <span>{t('type')}: <strong>{prova} ({tipoAppello})</strong></span>
                </div>
                <div className="flex items-center">
                    <UserIcon />
                    <span>{t('professor')}: <strong>{exam.docente.nome} {exam.docente.cognome}</strong></span>
                </div>
                <div className="flex items-center col-span-1 md:col-span-2 mt-1">
                    <CalendarIcon />
                    <span>{t('registration')}: <strong>{exam.aperturaStr}</strong> {t('registrationTo')} <strong className="text-red-600">{exam.chiusuraStr}</strong></span>
                </div>
            </div>
        </div>
    );
};

export default ExamDetails;