
import React from 'react';
import { Course, ExamType } from '../types';

interface CourseSidebarProps {
  courses: Course[];
  activeCourseId: string | null;
  setActiveCourseId: (id: string) => void;
  onNewCourse: () => void;
}

const CourseSidebar: React.FC<CourseSidebarProps> = ({ courses, activeCourseId, setActiveCourseId, onNewCourse }) => {
  return (
    <div className="w-64 bg-slate-900 h-full flex flex-col border-r border-slate-800 text-slate-300">
      <div className="p-6 overflow-y-auto">
        <div className="flex items-center space-x-3 mb-10">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg">
            <span className="text-white font-black text-lg">L</span>
          </div>
          <span className="text-white font-bold text-lg tracking-tight">Lumina Library</span>
        </div>

        <div className="mb-4 flex justify-between items-center">
          <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Folders</h3>
          <button 
            onClick={onNewCourse}
            className="p-1 hover:bg-slate-800 rounded-md transition-colors text-slate-500 hover:text-white"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
          </button>
        </div>

        <div className="space-y-1">
          {courses.map(course => (
            <button
              key={course.id}
              onClick={() => setActiveCourseId(course.id)}
              className={`w-full flex flex-col px-3 py-3 rounded-xl transition-all text-left group ${
                activeCourseId === course.id 
                  ? 'bg-blue-600 text-white shadow-lg scale-[1.02]' 
                  : 'hover:bg-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className="flex items-center space-x-3 mb-1">
                <svg className={`w-5 h-5 ${activeCourseId === course.id ? 'text-blue-200' : 'text-slate-600 group-hover:text-slate-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                </svg>
                <span className="text-sm font-bold truncate">{course.name}</span>
              </div>
              <div className={`text-[9px] font-black uppercase tracking-widest pl-8 ${activeCourseId === course.id ? 'text-blue-200/60' : 'text-slate-600'}`}>
                {course.examType}
              </div>
            </button>
          ))}
          {courses.length === 0 && (
            <div className="px-3 py-10 text-center border-2 border-dashed border-slate-800 rounded-2xl">
              <p className="text-[10px] text-slate-600 uppercase font-black tracking-widest">No Folders</p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-auto p-6 border-t border-slate-800">
        <div className="bg-slate-800/30 rounded-2xl p-4">
          <div className="flex items-center space-x-3 mb-3">
             <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center font-bold text-slate-400 text-xs">S</div>
             <div className="flex-1 min-w-0">
               <p className="text-[10px] font-bold text-slate-200 truncate">Academic Plan</p>
               <p className="text-[9px] text-slate-500 uppercase tracking-widest">Standard Tier</p>
             </div>
          </div>
          <button className="w-full py-2 bg-slate-700 hover:bg-slate-600 text-white text-[10px] font-bold rounded-lg transition-colors">
            Manage Subscription
          </button>
        </div>
      </div>
    </div>
  );
};

export default CourseSidebar;
