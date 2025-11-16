import React, { useState, useRef, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import LanguageSwitcher from './LanguageSwitcher';
import { courseList, CourseInfo } from '../data/courses';

interface InitialSearchProps {
    onSearch: (code: string) => void;
    isLoading: boolean;
}

const InitialSearch: React.FC<InitialSearchProps> = ({ onSearch, isLoading }) => {
    const [inputValue, setInputValue] = useState('');
    const [suggestions, setSuggestions] = useState<CourseInfo[]>([]);
    const { t } = useLanguage();
    const searchContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
                setSuggestions([]);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setInputValue(value);

        if (value.trim().length > 1) {
            const filtered = courseList.filter(course =>
                course.name.toLowerCase().includes(value.toLowerCase()) ||
                `[${course.code.toLowerCase()}]`.includes(value.toLowerCase())
            );
            setSuggestions(filtered);
        } else {
            setSuggestions([]);
        }
    };

    const handleSuggestionClick = (course: CourseInfo) => {
        setInputValue(course.name);
        setSuggestions([]);
        onSearch(course.code);
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (isLoading) return;

        const searchTerm = inputValue.trim();
        if (!searchTerm) return;

        // Check if input exactly matches a course name or code from the list
        const foundCourse = courseList.find(c =>
            c.name.toLowerCase() === searchTerm.toLowerCase() ||
            c.code.toLowerCase() === searchTerm.toLowerCase()
        );

        const codeToSearch = foundCourse ? foundCourse.code : searchTerm.toUpperCase();

        setSuggestions([]);
        onSearch(codeToSearch);
    };

    return (
        <div className="w-full max-w-2xl text-center p-4" ref={searchContainerRef}>
            <div className="flex justify-center items-center gap-4 mb-8">
                <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 tracking-tight">
                    <span className="text-blue-600">UniMi</span> {t('appName').replace('UniMi ', '')}
                </h1>
                <LanguageSwitcher />
            </div>

            <div className="relative">
                <form onSubmit={handleSearch} className="flex items-center w-full">
                    <input
                        type="text"
                        value={inputValue}
                        onChange={handleInputChange}
                        placeholder={t('searchPlaceholder')}
                        className="flex-grow px-5 py-3 text-lg border border-gray-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-300 z-10"
                        aria-label="Course code"
                        autoFocus
                        autoComplete="off"
                    />
                    <button
                        type="submit"
                        className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-r-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-300 disabled:bg-blue-300 text-lg z-10"
                        disabled={isLoading}
                    >
                        {isLoading ? t('loading') : t('search')}
                    </button>
                </form>

                {suggestions.length > 0 && (
                    <ul className="absolute z-20 mt-1 w-full bg-white border border-gray-300 rounded-lg shadow-lg max-h-80 overflow-y-auto text-left">
                        {suggestions.map(course => (
                            <li
                                key={course.code}
                                onClick={() => handleSuggestionClick(course)}
                                className="px-4 py-3 hover:bg-blue-50 cursor-pointer border-b last:border-b-0"
                                role="option"
                                aria-selected="false"
                            >
                                <span className="font-semibold text-gray-800 block">{course.name}</span>
                                <span className="text-sm text-blue-600 font-mono">[{course.code}]</span>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
};

export default InitialSearch;
