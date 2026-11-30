import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Erro inesperado na aplicação.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full flex items-center justify-center bg-[#ECEFF3] dark:bg-[#111620] text-[#171A21] dark:text-[#F1F5F9] p-6">
          <div className="w-full max-w-md rounded-2xl border border-[#DCE1EA] dark:border-[#273043] bg-white dark:bg-[#161B26] p-6 shadow-xl text-center">
            <span className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#FEE2E2] dark:bg-[#3B181E] text-[#DC2626] dark:text-[#F87171]">
              <AlertTriangle className="w-6 h-6" aria-hidden="true" />
            </span>
            <h1 className="mt-4 font-display text-xl font-bold">
              Algo saiu do esperado
            </h1>
            <p className="mt-2 text-sm text-[#5A6375] dark:text-[#94A3B8] leading-relaxed">
              Ocorreu uma falha ao processar uma ação no estúdio. Recarregue a página para continuar com segurança.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-[#D93848] hover:bg-[#BE2B3A] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>Recarregar página</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
