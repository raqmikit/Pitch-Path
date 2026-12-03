import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Une erreur inattendue est survenue.',
    };
  }

  componentDidCatch(error: Error): void {
    console.error('Application ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0A110E] text-[#F1F5F2] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-lg bg-[#111C17] border border-white/12 p-6 text-center space-y-4">
            <h1 className="font-display font-bold text-3xl text-white">
              Interruption inattendue
            </h1>
            <p className="text-sm text-emerald-100/75">
              Un incident technique s&apos;est produit lors de la synchronisation. Vous pouvez recharger l&apos;application sans perdre votre progression locale.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-md bg-emerald-500 text-[#05120B] font-bold text-sm hover:bg-emerald-400 transition-colors cursor-pointer"
            >
              Recharger le jeu
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
