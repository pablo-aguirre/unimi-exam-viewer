import React, { useState, useMemo } from 'react';
import type { Subject, Appello, CalendarEvent, ColorInfo } from '../types';
import { parseDate, toDateKey, generateCourseColorMap } from '../utils';
import { useLanguage } from '../contexts/LanguageContext';

interface CalendarViewProps {
    subjects: Subject[];
    onExamClick: (exam: Appello, color: ColorInfo, subjectName: string) => void;
}

const CalendarView: React.FC<CalendarViewProps> = ({ subjects, onExamClick }) => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const { language, t } = useLanguage();

    const { eventsByDate } = useMemo(() => {
        const colorMap = generateCourseColorMap(subjects);
        const eventMap = new Map<string, CalendarEvent[]>();

        subjects.forEach(subject => {
            const color = colorMap.get(subject.codIns);
            if (!color) return;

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
        return { eventsByDate: eventMap };
    }, [subjects, language]);

    const changeMonth = (offset: number) => {
        setCurrentDate(prevDate => {
            const newDate = new Date(prevDate);
            newDate.setMonth(newDate.getMonth() + offset);
            return newDate;
        });
    };

    const calendarGrid = useMemo(() => {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const firstDayOfMonth = new Date(year, month, 1);
        const days = [];

        const dayOfWeek = firstDayOfMonth.getDay();
        const startOffset = dayOfWeek === 0 ? 6 : dayOfWeek - 1;

        const startDate = new Date(firstDayOfMonth);
        startDate.setDate(startDate.getDate() - startOffset);

        for (let i = 0; i < 42; i++) {
            const date = new Date(startDate);
            date.setDate(startDate.getDate() + i);
            days.push(date);
        }
        return days;
    }, [currentDate]);

    const todayKey = toDateKey(new Date());

    return (
        <div className="bg-white p-4 sm:p-6 rounded-xl shadow-md">
            <div className="flex justify-between items-center mb-4">
                <button
                    onClick={() => changeMonth(-1)}
                    className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                    aria-label="Previous month"
                >
                    <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                </button>
                <div className="flex items-center gap-4">
                    <h3 className="text-xl font-bold text-gray-800 text-center capitalize">
                        {currentDate.toLocaleString(language, { month: 'long', year: 'numeric' })}
                    </h3>
                    <button
                        onClick={() => setCurrentDate(new Date())}
                        className="px-3 py-1 text-sm font-semibold text-gray-600 border border-gray-300 rounded-md hover:bg-gray-100 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
                        aria-label="Go to today's month"
                    >
                        {t('today')}
                    </button>
                </div>
                <button
                    onClick={() => changeMonth(1)}
                    className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                    aria-label="Next month"
                >
                    <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                </button>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center font-semibold text-gray-500 text-sm pb-2 border-b">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => <div key={day} className="py-2">{day}</div>)}
            </div>

            <div className="grid grid-cols-7 gap-1 mt-1">
                {calendarGrid.map(date => {
                    const dateKey = toDateKey(date);
                    const events = eventsByDate.get(dateKey) || [];
                    const isCurrentMonth = date.getMonth() === currentDate.getMonth();
                    const isToday = dateKey === todayKey;

                    return (
                        <div
                            key={date.toString()}
                            className={`h-24 sm:h-32 flex flex-col border border-gray-100 p-1.5 overflow-hidden rounded-md transition-colors ${
                                isCurrentMonth ? 'bg-white' : 'bg-gray-50'
                            } ${isToday ? 'border-blue-500' : ''}`}
                        >
              <span
                  className={`text-xs sm:text-sm font-semibold self-end mb-1 flex items-center justify-center h-6 w-6 rounded-full ${
                      isCurrentMonth ? 'text-gray-700' : 'text-gray-400'
                  } ${isToday ? 'bg-blue-600 text-white' : ''}`}
              >
                {date.getDate()}
              </span>
                            <div className="flex-1 overflow-y-auto text-left text-xs space-y-1 pr-1">
                                {events.map((event, index) => (
                                    <button
                                        key={index}
                                        onClick={() => onExamClick(event.exam, event.color, event.subjectName)}
                                        className={`w-full text-left ${event.color.bg} ${event.color.text} p-1 rounded-md leading-tight truncate border-l-4 ${event.color.border} hover:opacity-80 transition-opacity`}
                                        title={`${event.subjectName} - ${event.exam.nomeAppello}`}
                                    >
                                        {event.subjectName}
                                    </button>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default CalendarView;