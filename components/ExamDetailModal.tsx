import React, { useEffect, useRef } from 'react';
import type { Appello, ColorInfo } from '../types';
import ExamDetails from './ExamDetails';

interface ExamDetailModalProps {
    exam: Appello | null;
    color: ColorInfo | undefined;
    subjectName: string;
    onClose: () => void;
}

const ExamDetailModal: React.FC<ExamDetailModalProps> = ({ exam, color, subjectName, onClose }) => {
    const modalRef = useRef<HTMLDivElement>(null);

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
        }

        document.addEventListener('keydown', handleKeyDown);
        document.addEventListener('mousedown', handleClickOutside);

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [onClose]);

    if (!exam) return null;

    const safeColor = color || { bg: 'bg-gray-200', text: 'text-gray-800', border: 'border-gray-400' };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4" role="dialog" aria-modal="true" aria-labelledby="exam-details-title">
            <div ref={modalRef} className="bg-white rounded-xl shadow-2xl w-full max-w-2xl transform transition-all animate-fade-in-up overflow-hidden">
                <div className={`p-5 ${safeColor.bg} border-b-4 ${safeColor.border}`}>
                    <div className="flex justify-between items-start">
                        <div>
                            <h2 id="exam-details-title" className={`text-xl font-bold ${safeColor.text}`}>{subjectName}</h2>
                            <p className={`text-sm mt-1 font-semibold ${safeColor.text}`}>{exam.nomeAppello}</p>
                        </div>
                        <button
                            onClick={onClose}
                            className={`p-1 rounded-full ${safeColor.text} opacity-70 hover:opacity-100 hover:bg-black/10 transition-all`}
                            aria-label="Close modal"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </div>

                <div className="p-6">
                    <ExamDetails exam={exam} />
                </div>
            </div>
        </div>
    );
};

export default ExamDetailModal;
