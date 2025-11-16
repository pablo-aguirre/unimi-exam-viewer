import React, { useState, useMemo } from 'react';
import type { Subject, CalendarEvent } from '../types';
import { generateCourseColorMap, parseDate, toDateKey } from '../utils';
import MiniCalendar from './MiniCalendar';
import { useLanguage } from '../contexts/LanguageContext';

interface QuadrimestralViewProps {
    subjects: Subject[];
    onDayClick: (date: Date) => void;
    selectedDay: Date | null;
}

type PeriodKey = 'q1' | 'q2' | 'q3';

const periods: Record<PeriodKey, { name: string; months: number[] }> = {
    q1: { name: '1° Quad. (Nov-Feb)', months: [10, 11, 0, 1] },
    q2: { name: '2° Quad. (Mar-Giu)', months: [2, 3, 4, 5] },
    q3: { name: '3° Quad. (Giu-Ott)', months: [5, 6, 7, 8, 9] },
};

const getCurrentAcademicYearStart = () => {
    const today = new Date();
    // Academic year starts in September (month 8). If we are before Sep, the academic year started last calendar year.
    return today.getMonth() < 8 ? today.getFullYear() - 1 : today.getFullYear();
};

const QuadrimestralView: React.FC<QuadrimestralViewProps> = ({ subjects, onDayClick, selectedDay }) => {
    const [academicYearStart, setAcademicYearStart] = useState(getCurrentAcademicYearStart);
    const [selectedPeriod, setSelectedPeriod] = useState<PeriodKey>('q1');
    const { language } = useLanguage();

    const eventsByDate = useMemo(() => {
        const colorMap = generateCourseColorMap(subjects);
        const eventMap = new Map<string, CalendarEvent[]>();

        subjects.forEach(subject => {
            const color = colorMap.get(subject.codIns);
            if (!color) return;
            // FIX: Use translated subject name
            const subjectName = language === 'en' && subject.descrInsEng ? subject.descrInsEng : subject.descrIns;
            subject.appelli.forEach(exam => {
                const date = parseDate(exam.dataStr);
                const key = toDateKey(date);
                if (!eventMap.has(key)) {
                    eventMap.set(key, []);
                }
                eventMap.get(key)!.push({
                    subjectName: subjectName,
                    exam,
                    color,
                });
            });
        });
        return eventMap;
    }, [subjects, language]);

    const displayedPeriod = periods[selectedPeriod];
    const academicYearLabel = `${academicYearStart}/${academicYearStart + 1}`;

    return (
        <div className="bg-white p-4 sm:p-6 rounded-xl shadow-md">
            <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
                {/* Year Navigation */}
                <div className="flex items-center gap-2">
                    <button onClick={() => setAcademicYearStart(y => y - 1)} className="p-2 rounded-full hover:bg-gray-100 transition-colors" aria-label="Previous academic year">
                        <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                    </button>
                    <span className="font-bold text-gray-800 text-lg whitespace-nowrap">{academicYearLabel}</span>
                    <button onClick={() => setAcademicYearStart(y => y + 1)} className="p-2 rounded-full hover:bg-gray-100 transition-colors" aria-label="Next academic year">
                        <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                    </button>
                </div>

                {/* Period Navigation */}
                <div className="inline-flex rounded-md shadow-sm" role="group">
                    {(Object.keys(periods) as PeriodKey[]).map((key, index) => (
                        <button
                            key={key}
                            onClick={() => setSelectedPeriod(key)}
                            className={`px-4 py-2 text-sm font-semibold transition-colors duration-200 border border-gray-300 focus:z-10 focus:ring-2 focus:ring-blue-500 focus:outline-none
                  ${selectedPeriod === key ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-blue-50'}
                  ${index === 0 ? 'rounded-l-lg' : ''}
                  ${index === Object.keys(periods).length - 1 ? 'rounded-r-lg' : ''}
                  ${index > 0 ? 'border-l-0' : ''}
                `}
                        >
                            {periods[key].name}
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {displayedPeriod.months.map(month => {
                    // For Q1, Nov(10) and Dec(11) are in the academicYearStart. Jan(0) and Feb(1) are in the next year.
                    // For Q2 and Q3, all months are in academicYearStart + 1.
                    const year = (selectedPeriod === 'q1' && month >= 10) ? academicYearStart : academicYearStart + 1;
                    return (
                        <MiniCalendar
                            key={month}
                            year={year}
                            month={month}
                            eventsByDate={eventsByDate}
                            onDayClick={onDayClick}
                            selectedDay={selectedDay}
                            // FIX: Pass the language prop to MiniCalendar
                            language={language}
                        />
                    );
                })}
            </div>
        </div>
    );
};

export default QuadrimestralView;
