import React, { useState, useRef, useEffect } from 'react';
import type { Subject } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

type SortConfig = { key: string; direction: 'asc' | 'desc' };

interface FilterControlsProps {
    allCourses: Subject[];
    selectedCourses: string[]; // array of codIns
    onSelectionChange: (selected: string[]) => void;
    sortConfig: SortConfig;
    onSortChange: (config: SortConfig) => void;
    showSort: boolean;
}

const ArrowUpIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
    </svg>
);

const ArrowDownIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
);

const FilterControls: React.FC<FilterControlsProps> = ({ allCourses, selectedCourses, onSelectionChange, sortConfig, onSortChange, showSort }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const dropdownRef = useRef<HTMLDivElement>(null);
    const { language, t } = useLanguage();

    const sortOptions = [
        { key: 'courseName', label: t('sortCourseName') },
        { key: 'examDate', label: t('sortNextExam') },
        { key: 'closingDate', label: t('sortClosingSoon') }
    ];

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const handleCheckboxChange = (courseCode: string) => {
        const newSelection = selectedCourses.includes(courseCode)
            ? selectedCourses.filter(code => code !== courseCode)
            : [...selectedCourses, courseCode];
        onSelectionChange(newSelection);
    };

    const handleSortClick = (newKey: string) => {
        if (newKey === 'closingDate') {
            onSortChange({ key: 'closingDate', direction: 'asc' });
            return;
        }

        if (sortConfig.key === newKey) {
            onSortChange({
                key: newKey,
                direction: sortConfig.direction === 'asc' ? 'desc' : 'asc'
            });
        } else {
            onSortChange({
                key: newKey,
                direction: 'asc'
            });
        }
    };

    const getCourseName = (course: Subject) => {
        return language === 'en' && course.descrInsEng ? course.descrInsEng : course.descrIns;
    };

    const getButtonLabel = () => {
        if (selectedCourses.length === 0) {
            return t('filterByCourse');
        }
        if (selectedCourses.length === 1) {
            const course = allCourses.find(c => c.codIns === selectedCourses[0]);
            return course ? getCourseName(course) : t('courseSelected_one');
        }
        return t('courseSelected_other', { count: selectedCourses.length });
    };

    const filteredCourses = allCourses
        .filter(course =>
            getCourseName(course).toLowerCase().includes(searchTerm.toLowerCase())
        )
        .sort((a,b) => getCourseName(a).localeCompare(getCourseName(b)));

    return (
        <div className="flex flex-col sm:flex-row items-center gap-4 flex-wrap w-full">
            {/* Multi-select dropdown */}
            <div className="relative w-full sm:flex-1" ref={dropdownRef}>
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="w-full pl-4 pr-10 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors text-left bg-white flex justify-between items-center"
                    aria-haspopup="listbox"
                    aria-expanded={isOpen}
                    aria-label="Course filter"
                >
                    <span className="truncate">{getButtonLabel()}</span>
                    <div className="pointer-events-none inset-y-0 right-0 flex items-center px-2 text-gray-700">
                        <svg className={`fill-current h-4 w-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                    </div>
                </button>

                {isOpen && (
                    <div className="absolute z-20 mt-1 w-full bg-white border border-gray-300 rounded-md shadow-lg max-h-80 overflow-hidden flex flex-col">
                        <div className="p-2 border-b border-gray-200">
                            <input
                                type="text"
                                placeholder={t('searchCourses')}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                autoFocus
                            />
                        </div>
                        <ul role="listbox" aria-label="Course filter options" className="flex-1 overflow-y-auto">
                            {filteredCourses.length > 0 ? (
                                filteredCourses.map(course => (
                                    <li
                                        key={course.codIns}
                                        className="px-4 py-2 hover:bg-blue-50 cursor-pointer flex items-center"
                                        onClick={() => handleCheckboxChange(course.codIns)}
                                        role="option"
                                        aria-selected={selectedCourses.includes(course.codIns)}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={selectedCourses.includes(course.codIns)}
                                            onChange={() => {}}
                                            className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 mr-3 pointer-events-none"
                                            tabIndex={-1}
                                        />
                                        <span className="flex-1 truncate">{getCourseName(course)}</span>
                                    </li>
                                ))
                            ) : (
                                <li className="px-4 py-3 text-gray-500 italic">{t('noCourseMatchSearch')}</li>
                            )}
                        </ul>
                        {allCourses.length > 0 && (
                            <div className="p-2 border-t border-gray-200 flex justify-between items-center bg-gray-50">
                                <button onClick={() => onSelectionChange([])} className="text-sm text-blue-600 hover:underline px-2 py-1 rounded">{t('clearSelection')}</button>
                                <button onClick={() => onSelectionChange(allCourses.map(c => c.codIns))} className="text-sm text-blue-600 hover:underline px-2 py-1 rounded">{t('selectAll')}</button>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Sort controls */}
            {showSort && (
                <div className="flex items-center gap-2 flex-wrap justify-start w-full sm:w-auto">
                    {sortOptions.map(option => {
                        const isActive = sortConfig.key === option.key;
                        return (
                            <button
                                key={option.key}
                                onClick={() => handleSortClick(option.key)}
                                aria-pressed={isActive}
                                className={`px-4 py-2 text-sm font-semibold rounded-md flex items-center gap-1.5 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 border shadow-sm
                            ${isActive
                                    ? 'bg-blue-600 text-white border-blue-700'
                                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50 hover:border-gray-400'}
                            ${option.key === 'closingDate' && !isActive ? '!text-red-700 !border-red-400 font-bold hover:!bg-red-50' : ''}
                        `}
                            >
                                {option.label}
                                {isActive && option.key !== 'closingDate' && (
                                    sortConfig.direction === 'asc' ? <ArrowUpIcon /> : <ArrowDownIcon />
                                )}
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default FilterControls;