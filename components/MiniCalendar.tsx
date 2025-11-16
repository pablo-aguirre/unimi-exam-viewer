import React, { useMemo } from 'react';
import { toDateKey } from '../utils';
import type { CalendarEvent } from '../types';

interface MiniCalendarProps {
    year: number;
    month: number; // 0-11
    eventsByDate: Map<string, CalendarEvent[]>;
    onDayClick: (date: Date) => void;
    selectedDay: Date | null;
    language: string;
}

const MiniCalendar: React.FC<MiniCalendarProps> = ({ year, month, eventsByDate, onDayClick, selectedDay, language }) => {
    const monthName = new Date(year, month).toLocaleString(language, { month: 'long' });

    const calendarGrid = useMemo(() => {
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
    }, [year, month]);

    const todayKey = toDateKey(new Date());
    const selectedDayKey = selectedDay ? toDateKey(selectedDay) : null;

    return (
        <div className="p-3 border border-gray-200 rounded-lg bg-white">
            <h4 className="font-bold text-center text-blue-700 mb-2 capitalize">{monthName}</h4>
            <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-gray-400 mb-1">
                {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(day => <div key={`${month}-${day}`}>{day}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-1">
                {calendarGrid.map((date, index) => {
                    const dateKey = toDateKey(date);
                    const events = eventsByDate.get(dateKey) || [];
                    const isCurrentMonth = date.getMonth() === month;
                    const isToday = dateKey === todayKey;
                    const isSelected = dateKey === selectedDayKey;

                    const tooltipText = events.length > 0
                        ? events.map(e => `${e.subjectName}: ${e.exam.nomeAppello}`).join('\n')
                        : '';

                    const hasEvents = events.length > 0;

                    let dayStyle = '';
                    if (hasEvents) {
                        const uniqueCourseColors = new Set(events.map(e => e.color.bg));
                        if (uniqueCourseColors.size > 1) {
                            // Style for multiple different courses on the same day
                            dayStyle = 'bg-gradient-to-br from-purple-200 to-indigo-200 text-indigo-800';
                        } else {
                            // Style for a single course (or multiple exams of the same course)
                            dayStyle = `${events[0].color.bg} ${events[0].color.text}`;
                        }
                    }

                    return (
                        <button
                            key={index}
                            title={tooltipText}
                            onClick={() => hasEvents && onDayClick(date)}
                            disabled={!hasEvents}
                            className={`h-7 w-7 flex items-center justify-center rounded-full text-xs transition-all duration-200 focus:outline-none
                ${isCurrentMonth ? 'text-gray-700' : 'text-gray-300'}
                ${isToday ? 'bg-blue-600 text-white font-bold' : ''}
                ${!isToday && dayStyle ? dayStyle : ''}
                ${!isToday && hasEvents ? 'font-semibold' : ''}
                ${isSelected ? 'ring-2 ring-offset-1 ring-blue-500' : ''}
                ${hasEvents ? 'cursor-pointer hover:ring-2 hover:ring-blue-300' : 'cursor-default'}
              `}
                        >
                            {date.getDate()}
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

export default MiniCalendar;