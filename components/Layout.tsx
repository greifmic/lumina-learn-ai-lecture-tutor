
import React from 'react';
import { AppTab } from '../types';

interface LayoutProps {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  children: React.ReactNode;
  isProcessing: boolean;
  hasData: boolean;
  onReset: () => void;
}

const Layout: React.FC<LayoutProps> = ({ activeTab, setActiveTab, children, isProcessing, hasData, onReset }) => {
  const tabs = Object.values(AppTab);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header / Nav */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg italic">L</span>
              </div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">Lumina Learn</h1>
            </div>

            {hasData && (
              <nav className="flex space-x-1 bg-slate-100 p-1 rounded-xl">
                {tabs.map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    disabled={isProcessing}
                    className={`px-5 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                      activeTab === tab
                        ? 'bg-white text-blue-600 shadow-sm'
                        : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200 disabled:opacity-50'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </nav>
            )}

            <div className="flex items-center space-x-3">
              {hasData && (
                <button 
                  onClick={onReset}
                  className="px-3 py-1.5 text-xs font-bold text-slate-500 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all flex items-center border border-slate-200"
                >
                  <svg className="w-3.5 h-3.5 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  New Course
                </button>
              )}
              <div className="w-8 h-8 bg-slate-200 rounded-full"></div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden flex flex-col bg-slate-50">
        {children}
      </main>
    </div>
  );
};

export default Layout;
