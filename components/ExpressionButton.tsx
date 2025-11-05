
import React from 'react';
import { SparkleIcon } from '../constants';

interface ExpressionButtonProps {
    label: string;
    isSelected: boolean;
    onClick: () => void;
    disabled: boolean;
}

export const ExpressionButton: React.FC<ExpressionButtonProps> = ({ label, isSelected, onClick, disabled }) => {
    return (
        <button
            onClick={onClick}
            disabled={disabled}
            className={`w-full flex items-center justify-center px-4 py-3 rounded-lg border text-sm font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500 ${
                isSelected
                    ? 'bg-slate-900 text-white border-cyan-400 ring-2 ring-cyan-400'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
            <SparkleIcon className={`w-4 h-4 mr-2 ${isSelected ? 'text-cyan-400' : 'text-slate-500'}`} />
            {label}
        </button>
    );
};
