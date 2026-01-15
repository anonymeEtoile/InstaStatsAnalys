import React, { useState, useEffect } from 'react';
import FileUpload from './components/FileUpload';
import AnalysisDashboard from './components/AnalysisDashboard';
import { parseReport } from './services/parser';
import { ParsedReport } from './types';
import { Moon, Sun } from 'lucide-react';

const App: React.FC = () => {
  const [reportData, setReportData] = useState<ParsedReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  // Initialize theme
  useEffect(() => {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setDarkMode(true);
    }
  }, []);

  // Apply theme class
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const handleFileUpload = (content: string) => {
    setLoading(true);
    setTimeout(() => {
      try {
        const parsed = parseReport(content);
        setReportData(parsed);
      } catch (error) {
        console.error("Failed to parse report", error);
        alert("Error parsing file. Please ensure it matches the expected format.");
      } finally {
        setLoading(false);
      }
    }, 300);
  };

  const handleReset = () => {
    setReportData(null);
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50 dark:bg-dark-bg transition-colors">
        <div className="flex flex-col items-center">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-slate-200 dark:border-slate-700 border-t-brand-500 rounded-full animate-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-brand-500 font-bold text-xs">AI</span>
            </div>
          </div>
          <p className="text-slate-600 dark:text-slate-400 font-medium mt-4 animate-pulse">Analyzing conversation data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen transition-colors duration-300">
      {/* Global Theme Toggle */}
      <button 
        onClick={() => setDarkMode(!darkMode)}
        className="fixed bottom-6 right-6 z-50 p-3 rounded-full bg-white dark:bg-slate-800 text-slate-800 dark:text-yellow-400 shadow-lg border border-slate-200 dark:border-slate-700 hover:scale-110 transition-transform"
        aria-label="Toggle Theme"
      >
        {darkMode ? <Sun className="w-6 h-6" /> : <Moon className="w-6 h-6" />}
      </button>

      {!reportData ? (
        <FileUpload onFileUpload={handleFileUpload} />
      ) : (
        <AnalysisDashboard data={reportData} onReset={handleReset} />
      )}
    </div>
  );
};

export default App;