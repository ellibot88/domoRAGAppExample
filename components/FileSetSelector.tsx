import React from 'react';
import { ChevronDown, Database } from 'lucide-react';
import { FileSet } from '../types';

interface FileSetSelectorProps {
  currentFileSet: string;
  onChange: (id: string) => void;
  options: FileSet[];
}

const FileSetSelector: React.FC<FileSetSelectorProps> = ({ currentFileSet, onChange, options }) => {
  const [isOpen, setIsOpen] = React.useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  const selectedOption = options.find(o => o.id === currentFileSet) || options[0];

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 bg-white border border-slate-200 hover:border-blue-400 hover:bg-slate-50 transition-colors px-3 py-1.5 rounded-full text-sm font-medium text-slate-700 shadow-sm"
      >
        <Database className="w-4 h-4 text-blue-500" />
        <span className="max-w-[120px] truncate">{selectedOption.name}</span>
        <ChevronDown className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-slate-100 py-1 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="px-3 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Select Knowledge Base
          </div>
          {options.map((option) => (
            <button
              key={option.id}
              onClick={() => {
                onChange(option.id);
                setIsOpen(false);
              }}
              className={`w-full text-left px-4 py-2 text-sm transition-colors flex items-center justify-between
                ${currentFileSet === option.id 
                  ? 'bg-blue-50 text-blue-700' 
                  : 'text-slate-700 hover:bg-slate-50'
                }`}
            >
              <span className="truncate">{option.name}</span>
              {currentFileSet === option.id && (
                <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default FileSetSelector;
