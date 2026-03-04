import React, { useState } from 'react';
import { StravaActivity } from '../types';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, isToday, addMonths, subMonths, getDay } from 'date-fns';
import { es } from 'date-fns/locale';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface CalendarViewProps {
  activities: StravaActivity[];
  onSelectActivity: (activity: StravaActivity) => void;
  selectedId?: number;
}

export default function CalendarView({ activities, onSelectActivity, selectedId }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const startDate = monthStart;
  const endDate = monthEnd;

  const dateFormat = "MMMM yyyy";
  const days = eachDayOfInterval({ start: startDate, end: endDate });

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

  // Get day of week for the first day (0 = Sunday, 1 = Monday, etc.)
  const startDay = getDay(monthStart);
  
  // Adjust so Monday is the first day of the week
  const emptyDays = startDay === 0 ? 6 : startDay - 1;

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-4">
        <button onClick={prevMonth} className="p-1 hover:bg-slate-100 rounded-full transition-colors">
          <ChevronLeft className="w-5 h-5 text-slate-600" />
        </button>
        <h2 className="text-sm font-semibold text-slate-900 capitalize">
          {format(currentDate, dateFormat, { locale: es })}
        </h2>
        <button onClick={nextMonth} className="p-1 hover:bg-slate-100 rounded-full transition-colors">
          <ChevronRight className="w-5 h-5 text-slate-600" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center mb-2">
        {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map(day => (
          <div key={day} className="text-xs font-medium text-slate-400">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: emptyDays }).map((_, i) => (
          <div key={`empty-${i}`} className="h-8"></div>
        ))}
        
        {days.map(day => {
          const dayActivities = activities.filter(act => isSameDay(new Date(act.start_date), day));
          const hasActivity = dayActivities.length > 0;
          const isSelected = dayActivities.some(act => act.id === selectedId);
          const isCurrentDay = isToday(day);
          
          return (
            <div
              key={day.toString()}
              onClick={() => {
                if (hasActivity) {
                  onSelectActivity(dayActivities[0]);
                }
              }}
              className={`
                h-8 flex items-center justify-center rounded-full text-sm transition-colors
                ${!isSameMonth(day, monthStart) ? 'text-slate-300' : 'text-slate-700'}
                ${hasActivity ? 'cursor-pointer hover:bg-orange-100' : ''}
                ${isSelected ? 'bg-orange-500 text-white hover:bg-orange-600' : ''}
                ${hasActivity && !isSelected ? 'bg-orange-50 text-orange-600 font-semibold' : ''}
                ${isCurrentDay && !isSelected ? 'border-2 border-orange-500 font-bold' : ''}
              `}
            >
              {format(day, 'd')}
            </div>
          );
        })}
      </div>
    </div>
  );
}
