import React, { useRef, useState } from 'react';
import { Upload, FileText, Sparkles, BarChart2 } from 'lucide-react';

interface FileUploadProps {
  onFileUpload: (content: string) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileUpload }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    processFile(file);
  };

  const processFile = (file?: File) => {
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result;
        if (typeof text === 'string') {
          onFileUpload(text);
        }
      };
      reader.readAsText(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    processFile(e.dataTransfer.files?.[0]);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 dark:bg-dark-bg p-6 transition-colors">
      <div className="text-center mb-10 max-w-2xl">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-100 dark:bg-brand-900/30 text-brand-600 dark:text-brand-300 text-sm font-medium mb-4">
          <Sparkles className="w-4 h-4" />
          <span>Ultimate Edition</span>
        </div>
        <h1 className="text-5xl md:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-400 mb-6 tracking-tight">
          InstaStats
        </h1>
        <p className="text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
          Transform your <code className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2 py-1 rounded-md text-sm font-mono text-brand-600 dark:text-brand-400">rapport_statistiques.txt</code> into a powerful, interactive analytics dashboard.
        </p>
      </div>

      <div 
        className={`w-full max-w-xl relative overflow-hidden group border-2 border-dashed transition-all duration-300 rounded-3xl bg-white dark:bg-dark-card p-12 flex flex-col items-center cursor-pointer
          ${isDragging 
            ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/10 scale-105 shadow-xl' 
            : 'border-slate-300 dark:border-slate-700 hover:border-brand-400 dark:hover:border-brand-600 shadow-lg hover:shadow-2xl'
          }
        `}
        onClick={() => fileInputRef.current?.click()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-brand-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
        
        <div className={`p-5 rounded-2xl mb-6 transition-colors ${isDragging ? 'bg-brand-100 text-brand-600' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 group-hover:bg-brand-100 dark:group-hover:bg-brand-900/30 group-hover:text-brand-600 dark:group-hover:text-brand-400'}`}>
          <Upload className="w-12 h-12" />
        </div>
        
        <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Upload Analysis File</h3>
        <p className="text-slate-500 dark:text-slate-400 mb-8 text-center max-w-xs">
          Drag & drop your file here or click to browse your computer
        </p>
        
        <input 
          type="file" 
          accept=".txt" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          className="hidden" 
        />
        
        <button className="bg-brand-600 text-white px-8 py-3 rounded-xl font-semibold shadow-lg shadow-brand-500/30 hover:bg-brand-700 hover:shadow-brand-500/50 hover:-translate-y-1 transition-all flex items-center gap-2">
          <FileText className="w-5 h-5" />
          Select File
        </button>
      </div>
      
      <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 text-center text-slate-500 dark:text-slate-500 text-sm">
        <div className="flex flex-col items-center gap-2">
          <BarChart2 className="w-5 h-5" />
          <span>Interactive Charts</span>
        </div>
        <div className="flex flex-col items-center gap-2">
          <Sparkles className="w-5 h-5" />
          <span>Smart Insights</span>
        </div>
         <div className="flex flex-col items-center gap-2">
          <FileText className="w-5 h-5" />
          <span>100% Private</span>
        </div>
      </div>
    </div>
  );
};

export default FileUpload;