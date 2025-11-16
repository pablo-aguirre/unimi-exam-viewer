import React from 'react';
import type { Subject } from '../types';
import ExamDetails from './ExamDetails';
import { useLanguage } from '../contexts/LanguageContext';

interface CourseCardProps {
    subject: Subject;
}

const CourseCard: React.FC<CourseCardProps> = ({ subject }) => {
    const { language } = useLanguage();
    const courseName = language === 'en' && subject.descrInsEng ? subject.descrInsEng : subject.descrIns;

    return (
        <div className="bg-white rounded-xl shadow-md overflow-hidden mb-6 transition-transform duration-300 hover:shadow-lg hover:-translate-y-1">
            <div className="p-6">
                <h3 className="text-xl font-bold text-blue-700 mb-4 tracking-wide">{courseName}</h3>
                {subject.appelli && subject.appelli.length > 0 ? (
                    <div className="space-y-4">
                        {subject.appelli.map((exam) => (
                            <ExamDetails key={exam.idAppello} exam={exam} />
                        ))}
                    </div>
                ) : (
                    <p className="text-gray-500 italic">Nessun appello trovato per questo insegnamento.</p>
                )}
            </div>
        </div>
    );
};

export default CourseCard;