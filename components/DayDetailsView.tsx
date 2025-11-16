import React, { useEffect, useRef } from 'react';
import type { CalendarEvent } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

interface DayDetailsViewProps {
    selectedDate: Date;
    events: CalendarEvent[];
    onClose: () => void;
}

const DayDetailsView: React.FC<DayDetailsViewProps> = ({ selectedDate, events, onClose }) => {
    const modalRef = useRef<HTMLDivElement>(null);
    const { language, t } = useLanguage();

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };
        const handleClickOutside = (event: MouseEvent) => {
            if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
                onClose();
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [onClose]);

    const formattedDate = selectedDate.toLocaleDateString(language, {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });

    const getExamType = (exam: CalendarEvent['exam']) => {
        const prova = language === 'en' && exam.provaEng ? exam.provaEng : exam.prova;
        return prova;
    };

    return (
        <div
            className="fixed inset-0 bg-black bg-opacity-60 z-40 flex justify-center items-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="day-details-title"
        >
            <div
                ref={modalRef}
                className="bg-white rounded-xl shadow-2xl w-full max-w-2xl transform transition-all animate-fade-in-up overflow-hidden"
            >
                <div className="p-5 border-b-2 border-gray-100">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 id="day-details-title" className="text-lg font-bold text-gray-800">{t('examsOn')} {formattedDate}</h3>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-1 rounded-full text-gray-500 hover:bg-gray-200 hover:text-gray-800 transition-colors -mt-1 -mr-1"
                            aria-label={t('close')}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </div>

                <div className="p-6 space-y-3 max-h-[60vh] overflow-y-auto">
                    {events.map(({ exam, subjectName, color }, index) => (
                        <div
                            key={`${exam.idAppello}-${index}`}
                            className={`p-3 rounded-lg flex items-start gap-3 border-l-4 ${color.border} ${color.bg} ${color.text}`}
                        >
                            <div className="flex-shrink-0 mt-1">
                                <div className={`w-3 h-3 rounded-full ${color.border} bg-white`}></div>
                            </div>
                            <div>
                                <p className="font-bold text-sm">{subjectName}</p>
                                <p className="text-xs font-medium">{exam.nomeAppello}</p>
                                <div className="text-xs mt-1 flex flex-wrap items-center gap-x-4 gap-y-1">
                                    <span><strong>{t('time')}:</strong> {exam.ora}</span>
                                    <span><strong>{t('type')}:</strong> {getExamType(exam)}</span>
                                    <span><strong>{t('professor')}:</strong> {exam.docente.cognome}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default DayDetailsView;