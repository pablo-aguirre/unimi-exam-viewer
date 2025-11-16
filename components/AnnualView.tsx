import React, { useState, useMemo } from 'react';
import type { Subject, CalendarEvent } from '../types';
import { generateCourseColorMap, parseDate, toDateKey } from '../utils';
import MiniCalendar from './MiniCalendar';
import { useLanguage } from '../contexts/LanguageContext';

interface AnnualViewProps {
    subjects: Subject[];
    onDayClick: (date: Date) => void;
    selectedDay: Date | null;
}

const getCurrentAcademicYearStart = () => {
    const today = new Date();
    // Academic year starts in October (month 9). If we are before Oct, the academic year started last calendar year.
    return today.getMonth() < 9 ? today.getFullYear() - 1 : today.getFullYear();
};

const AnnualView: React.FC<AnnualViewProps> = ({ subjects, onDayClick, selectedDay }) => {
    const [academicYearStart, setAcademicYearStart] = useState(getCurrentAcademicYearStart);
    const { language, t } = useLanguage();

    const eventsByDate = useMemo(() => {
        const colorMap = generateCourseColorMap(subjects);
        const eventMap = new Map<string, CalendarEvent[]>();

        const getSubjectName = (subject: Subject) => {
            return language === 'en' && subject.descrInsEng ? subject.descrInsEng : subject.descrIns;
        };

        subjects.forEach(subject => {
            const color = colorMap.get(subject.codIns);
            if (!color) return;
            subject.appelli.forEach(exam => {
                const date = parseDate(exam.dataStr);
                const key = toDateKey(date);
                if (!eventMap.has(key)) {
                    eventMap.set(key, []);
                }
                eventMap.get(key)!.push({
                    subjectName: getSubjectName(subject),
                    exam,
                    color,
                });
            });
        });
        return eventMap;
    }, [subjects, language]);

    const academicMonths = useMemo(() => {
        const months = [];
        // Oct, Nov, Dec of the start year
        for (let i = 9; i <= 11; i++) {
            months.push({ year: academicYearStart, month: i });
        }
        // Jan to Sep of the next year
        for (let i = 0; i <= 8; i++) {
            months.push({ year: academicYearStart + 1, month: i });
        }
        return months;
    }, [academicYearStart]);

    const academicYearLabel = `${academicYearStart}/${academicYearStart + 1}`;

    return (
        <div className="bg-white p-4 sm:p-6 rounded-xl shadow-md">
            <div className="flex justify-between items-center mb-6">
                <button
                    onClick={() => setAcademicYearStart(y => y - 1)}
                    className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                    aria-label="Previous academic year"
                >
                    <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                </button>
                <div className="flex items-center gap-4">
                    <h3 className="text-xl font-bold text-gray-800 text-center">{academicYearLabel}</h3>
                    <button
                        onClick={() => setAcademicYearStart(getCurrentAcademicYearStart())}
                        className="px-3 py-1 text-sm font-semibold text-gray-600 border border-gray-300 rounded-md hover:bg-gray-100 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
                        aria-label="Go to current academic year"
                    >
                        {t('thisYear')}
                    </button>
                </div>
                <button
                    onClick={() => setAcademicYearStart(y => y + 1)}
                    className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                    aria-label="Next academic year"
                >
                    <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {academicMonths.map(({ year, month }) => (
                    <MiniCalendar
                        key={`${year}-${month}`}
                        year={year}
                        month={month}
                        eventsByDate={eventsByDate}
                        onDayClick={onDayClick}
                        selectedDay={selectedDay}
                        language={language}
                    />
                ))}
            </div>
        </div>
    );
};

export default AnnualView;