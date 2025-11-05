import React from 'react';

export const EXPRESSIONS = ['Feliz', 'Sorprendido', 'Serio', 'Alegre', 'Pensativo', 'Seguro'];

export const FACIAL_FEATURES: Record<string, string[]> = {
    'Ojos': ['Más grandes', 'Más pequeños'],
    'Labios': ['Más volumen'],
    'Nariz': ['Más delgada', 'Más gruesa'],
    'Cejas': ['Más pobladas', 'Menos pobladas'],
};

export const HAIR_OPTIONS = ['Rubio', 'Pelirrojo', 'Moreno', 'Calvo'];

export const SparkleIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M12 3L9.5 8.5L4 10L9.5 11.5L12 17L14.5 11.5L20 10L14.5 8.5L12 3Z" />
    </svg>
);


export const UploadIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="17 8 12 3 7 8" />
    <line x1="12" y1="3" x2="12" y2="15" />
  </svg>
);