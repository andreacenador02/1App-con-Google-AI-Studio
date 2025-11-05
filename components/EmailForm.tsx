import React, { useState, FormEvent } from 'react';

interface EmailFormProps {
    onSubmit: (email: string) => void;
    isSending: boolean;
    status: 'idle' | 'success' | 'error';
}

const MailIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" />
    </svg>
);

const CheckCircleIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
  </svg>
);

const ExclamationCircleIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z" />
  </svg>
);


export const EmailForm: React.FC<EmailFormProps> = ({ onSubmit, isSending, status }) => {
    const [email, setEmail] = useState('');

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        if (!email) return;
        onSubmit(email);
    };

    return (
        <div className="bg-slate-50 p-6 rounded-lg border border-slate-200">
            <h3 className="text-lg font-semibold text-slate-800">Enviar por correo electrónico</h3>
            <p className="mt-1 text-sm text-slate-600">Recibe la miniatura generada en tu bandeja de entrada.</p>
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                <div>
                    <label htmlFor="email" className="sr-only">
                        Dirección de correo electrónico
                    </label>
                    <input
                        type="email"
                        name="email"
                        id="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="block w-full rounded-md border-slate-300 shadow-sm focus:border-cyan-500 focus:ring-cyan-500 sm:text-sm"
                        placeholder="tu@email.com"
                        required
                        disabled={isSending}
                        aria-label="Dirección de correo electrónico"
                    />
                </div>
                <button
                    type="submit"
                    disabled={isSending || !email}
                    className="w-full flex items-center justify-center px-4 py-2.5 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-slate-900 hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-800 disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors"
                >
                    {isSending ? (
                        <>
                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Enviando...
                        </>
                    ) : (
                        <>
                            <MailIcon className="w-5 h-5 mr-2" />
                            Enviar Miniatura
                        </>
                    )}
                </button>
                {status === 'success' && (
                    <div className="flex items-center text-sm text-green-600 bg-green-100 p-3 rounded-md" role="alert">
                        <CheckCircleIcon className="w-5 h-5 mr-2"/>
                        <span>¡Correo enviado con éxito!</span>
                    </div>
                )}
                {status === 'error' && (
                    <div className="flex items-center text-sm text-red-600 bg-red-100 p-3 rounded-md" role="alert">
                        <ExclamationCircleIcon className="w-5 h-5 mr-2"/>
                        <span>Error al enviar el correo. Inténtalo de nuevo.</span>
                    </div>
                )}
            </form>
        </div>
    );
};