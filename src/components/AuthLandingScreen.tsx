import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  Loader2,
  LogOut,
  Mail,
  Moon,
  Sun,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import studioShowcaseImg from '../assets/images/auth_studio_showcase_1795996595808.jpg';
import {
  getPasswordStrength,
  getUserInitials,
  mapFirebaseAuthError,
  normalizeAuthEmail,
  normalizeDisplayName,
  validateLoginInput,
  validateRegisterInput,
  validateResetEmailInput,
  type AuthFieldErrors,
} from '../core/authValidation';
import type { ThemeMode } from '../types/project';
import { BrandLogo } from './BrandLogo';

export type AuthScreenMode = 'login' | 'register' | 'reset';

interface AuthLandingScreenProps {
  visible: boolean;
  theme: ThemeMode;
  currentUser: User | null;
  authLoading: boolean;
  isInstallable: boolean;
  isInstalled: boolean;
  onToggleTheme: () => void;
  onInstallClick: () => void;
  onSignInWithGoogle: () => Promise<void>;
  onLoginWithEmail: (email: string, password: string) => Promise<void>;
  onRegisterWithEmail: (
    displayName: string,
    email: string,
    password: string
  ) => Promise<void>;
  onSendPasswordReset: (email: string) => Promise<void>;
  onSignOut: () => Promise<void>;
  onEnterStudio: () => void;
}

function GoogleIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export function AuthLandingScreen({
  visible,
  theme,
  currentUser,
  authLoading,
  isInstallable,
  isInstalled,
  onToggleTheme,
  onInstallClick,
  onSignInWithGoogle,
  onLoginWithEmail,
  onRegisterWithEmail,
  onSendPasswordReset,
  onSignOut,
  onEnterStudio,
}: AuthLandingScreenProps) {
  const [mode, setMode] = useState<AuthScreenMode>('login');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<AuthFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [submittingAction, setSubmittingAction] = useState<
    'google' | 'email' | 'reset' | 'logout' | null
  >(null);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setFieldErrors({});
    setFormError(null);
    setFormSuccess(null);
  }, [mode]);

  if (!visible) return null;

  const isDark = theme === 'dark';
  const isBusy = submittingAction !== null || authLoading;
  const strength = getPasswordStrength(password);

  const handleGoogleClick = async () => {
    setFieldErrors({});
    setFormError(null);
    setFormSuccess(null);
    setSubmittingAction('google');
    try {
      await onSignInWithGoogle();
    } catch (error) {
      setFormError(mapFirebaseAuthError(error));
    } finally {
      setSubmittingAction(null);
    }
  };

  const handleFormSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFieldErrors({});
    setFormError(null);
    setFormSuccess(null);

    if (mode === 'reset') {
      const check = validateResetEmailInput(email);
      if (!check.valid) {
        setFieldErrors({ email: check.error });
        return;
      }
      setSubmittingAction('reset');
      try {
        await onSendPasswordReset(normalizeAuthEmail(email));
        setFormSuccess(
          'Enviamos um link de redefinição de senha para o seu e-mail. Confira a caixa de entrada e o spam.'
        );
      } catch (error) {
        setFormError(mapFirebaseAuthError(error));
      } finally {
        setSubmittingAction(null);
      }
      return;
    }

    if (mode === 'login') {
      const check = validateLoginInput({ email, password });
      if (!check.valid) {
        setFieldErrors(check.errors);
        return;
      }
      setSubmittingAction('email');
      try {
        await onLoginWithEmail(normalizeAuthEmail(email), password);
      } catch (error) {
        setFormError(mapFirebaseAuthError(error));
      } finally {
        setSubmittingAction(null);
      }
      return;
    }

    const check = validateRegisterInput({
      displayName,
      email,
      password,
      confirmPassword,
    });
    if (!check.valid) {
      setFieldErrors(check.errors);
      return;
    }
    setSubmittingAction('email');
    try {
      await onRegisterWithEmail(
        normalizeDisplayName(displayName),
        normalizeAuthEmail(email),
        password
      );
    } catch (error) {
      setFormError(mapFirebaseAuthError(error));
    } finally {
      setSubmittingAction(null);
    }
  };

  const handleLogoutClick = async () => {
    setFormError(null);
    setSubmittingAction('logout');
    try {
      await onSignOut();
    } catch (error) {
      setFormError(mapFirebaseAuthError(error));
    } finally {
      setSubmittingAction(null);
    }
  };

  return (
    <div
      role="region"
      aria-label="Página inicial e acesso ao Print3D Maker"
      data-testid="auth-landing-screen"
      className="fixed inset-0 z-40 overflow-y-auto bg-[#ECEFF3] dark:bg-[#111620] text-[#171A21] dark:text-[#F1F5F9] transition-colors"
    >
      <div className="min-h-full flex flex-col justify-between max-w-6xl mx-auto px-4 sm:px-8 py-4 sm:py-5">
        {/* Clean Top Navigation Header */}
        <header className="flex items-center justify-between gap-4 pb-4 border-b border-[#DCE1EA] dark:border-[#232B3B]">
          <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <BrandLogo size={32} className="rounded-xl shrink-0" />
            <span className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#171A21] dark:text-[#F8FAFC] whitespace-nowrap shrink-0">
              Print3D Maker
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!isInstalled && (
              <button
                type="button"
                data-testid="auth-pwa-install-btn"
                onClick={onInstallClick}
                className="inline-flex items-center justify-center gap-2 h-11 sm:h-9 px-3.5 rounded-xl sm:rounded-lg border border-[#D5DCE6] dark:border-[#2C3649] bg-white dark:bg-[#1A2130] hover:bg-[#F3F6FA] dark:hover:bg-[#242E42] text-[#171A21] dark:text-[#E2E8F0] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D93848]"
              >
                <Download
                  className="w-4 h-4 text-[#D93848] dark:text-[#E84C5C] shrink-0"
                  aria-hidden="true"
                />
                <span>{isInstallable ? 'Instalar App' : 'Instalar PWA'}</span>
              </button>
            )}

            <button
              type="button"
              data-testid="auth-theme-toggle"
              onClick={onToggleTheme}
              aria-pressed={isDark}
              aria-label={
                isDark ? 'Alternar para tema claro' : 'Alternar para tema escuro'
              }
              className="inline-flex items-center justify-center w-11 h-11 sm:w-9 sm:h-9 rounded-xl sm:rounded-lg border border-[#D5DCE6] dark:border-[#2C3649] bg-white dark:bg-[#1A2130] hover:bg-[#F3F6FA] dark:hover:bg-[#242E42] text-[#374151] dark:text-[#E2E8F0] transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D93848]"
            >
              {isDark ? (
                <Sun className="w-4 h-4 text-[#FBBF24]" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4 text-[#374151]" aria-hidden="true" />
              )}
            </button>
          </div>
        </header>

        {/* Main 2-Column Split Workspace (Auth card first on mobile, right column on lg+) */}
        <main className="my-auto py-5 sm:py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-9 items-center">
          {/* Left Architectural Studio Showcase */}
          <section className="order-2 lg:order-1 lg:col-span-7 flex flex-col justify-center gap-5">
            <div>
              <h1
                style={{ fontSize: 'clamp(1.75rem, 3vw, 2.75rem)' }}
                className="font-display font-bold tracking-tight leading-[1.12] text-[#171A21] dark:text-[#F8FAFC] text-balance max-w-2xl"
              >
                Crie peças 3D personalizadas prontas para imprimir
              </h1>
              <p className="mt-2.5 text-sm sm:text-[15px] text-[#4A5365] dark:text-[#94A3B8] leading-relaxed max-w-xl">
                Modele corações dupla vista, chaveiros a partir de SVG ou imagem e placas sob medida na mesa da sua impressora, com exportação direta em 3MF, STL e OBJ.
              </p>
            </div>

            {/* Studio Visual Showcase Card */}
            <div className="rounded-2xl overflow-hidden border border-[#D5DCE6] dark:border-[#262E3E] bg-white dark:bg-[#161B26]">
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#161B26]">
                {!imageFailed ? (
                  <img
                    src={studioShowcaseImg}
                    alt="Peças personalizadas impressas em 3D sobre mesa texturizada PEI: plaquetas com nomes, coração dupla vista e chaveiros"
                    referrerPolicy="no-referrer"
                    onError={() => setImageFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-[#161B26] text-center">
                    <BrandLogo size={72} className="rounded-2xl" />
                    <p className="mt-4 font-display text-lg font-bold text-[#F8FAFC]">
                      Estúdio paramétrico 3D
                    </p>
                    <p className="mt-1 text-xs text-[#94A3B8] max-w-xs">
                      Cálculo de filamento, medidas em milímetros e exportação imediata para fatiadores.
                    </p>
                  </div>
                )}
              </div>

              <div className="px-4 py-3 sm:px-5 sm:py-3.5 border-t border-[#E2E8F0] dark:border-[#232B3B] flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                <p className="text-xs sm:text-sm font-semibold text-[#171A21] dark:text-[#F8FAFC]">
                  Salve seus projetos na nuvem ou trabalhe offline
                </p>
                <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 text-[11px] sm:text-xs text-[#5A6375] dark:text-[#94A3B8]">
                  <span>Coração Dupla Vista</span>
                  <span aria-hidden="true">·</span>
                  <span>Chaveiros SVG & PNG</span>
                  <span aria-hidden="true">·</span>
                  <span>3MF / STL / OBJ</span>
                </div>
              </div>
            </div>
          </section>

          {/* Right Authentication Card */}
          <section className="order-1 lg:order-2 lg:col-span-5 flex flex-col justify-center">
            <div className="rounded-2xl border border-[#D5DCE6] dark:border-[#262E3E] bg-white dark:bg-[#161B26] p-5 sm:p-6 shadow-[0_18px_40px_-18px_rgba(15,23,42,0.16)] dark:shadow-[0_22px_48px_-16px_rgba(0,0,0,0.55)]">
              {currentUser ? (
                /* Signed-in Active Account Panel */
                <div data-testid="auth-signed-in-panel" className="space-y-5">
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#171A21] dark:text-[#F8FAFC]">
                      Conta conectada
                    </h2>
                    <p className="mt-1 text-xs sm:text-sm text-[#5A6375] dark:text-[#94A3B8]">
                      Você já está conectado e pronto para abrir o estúdio 3D.
                    </p>
                  </div>

                  <div className="flex items-center gap-3.5 p-3.5 rounded-xl border border-[#DCE1EA] dark:border-[#273043] bg-[#F8FAFC] dark:bg-[#111620]">
                    {currentUser.photoURL ? (
                      <img
                        src={currentUser.photoURL}
                        alt={currentUser.displayName || 'Foto do perfil'}
                        referrerPolicy="no-referrer"
                        className="w-11 h-11 rounded-full object-cover border border-[#D5DCE6] dark:border-[#2C3649] shrink-0"
                      />
                    ) : (
                      <span className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#D93848] text-white font-display text-sm font-bold shrink-0">
                        {getUserInitials(
                          currentUser.displayName,
                          currentUser.email
                        )}
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-bold text-[#171A21] dark:text-[#F8FAFC] truncate">
                        {currentUser.displayName || 'Maker Print3D'}
                      </div>
                      <div className="text-xs text-[#5A6375] dark:text-[#94A3B8] truncate">
                        {currentUser.email}
                      </div>
                    </div>
                  </div>

                  {!currentUser.emailVerified && (
                    <div
                      role="status"
                      className="flex items-start gap-2.5 p-3 rounded-xl border border-[#F59E0B]/35 bg-[#FFFBEB] dark:bg-[#2A2111] text-xs text-[#92400E] dark:text-[#FDE68A]"
                    >
                      <Mail className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>
                        Confirme seu e-mail pelo link enviado para ativar a sincronização na nuvem. Seus projetos locais continuam salvos.
                      </span>
                    </div>
                  )}

                  {formError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 p-3 rounded-xl border border-[#EF4444]/40 bg-[#FEF2F2] dark:bg-[#2D161A] text-xs text-[#B91C1C] dark:text-[#FCA5A5]"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{formError}</span>
                    </div>
                  )}

                  <div className="space-y-2.5">
                    <button
                      type="button"
                      data-testid="enter-studio-authenticated-btn"
                      onClick={onEnterStudio}
                      className="w-full inline-flex items-center justify-center gap-2 h-12 rounded-xl bg-[#D93848] hover:bg-[#BE2B3A] active:bg-[#A62331] text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D93848]"
                    >
                      <span>Entrar no Estúdio 3D</span>
                      <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      data-testid="auth-signout-btn"
                      onClick={() => void handleLogoutClick()}
                      disabled={isBusy}
                      className="w-full inline-flex items-center justify-center gap-2 h-11 rounded-xl border border-[#D5DCE6] dark:border-[#2C3649] bg-transparent hover:bg-[#F3F6FA] dark:hover:bg-[#1E2636] text-[#475569] dark:text-[#CBD5E1] text-sm font-medium transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
                    >
                      <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Sair da conta</span>
                    </button>
                  </div>
                </div>
              ) : (
                /* Login / Cadastro / Google Quick Access Flow */
                <div>
                  <div className="mb-4">
                    <h2 className="font-display text-xl font-bold tracking-tight text-[#171A21] dark:text-[#F8FAFC]">
                      {mode === 'login'
                        ? 'Entre na sua conta'
                        : mode === 'register'
                        ? 'Crie sua conta'
                        : 'Recuperar senha'}
                    </h2>
                    <p className="mt-0.5 text-xs text-[#5A6375] dark:text-[#94A3B8]">
                      {mode === 'login'
                        ? 'Acesse com 1 clique via Google ou use seu e-mail cadastrado.'
                        : mode === 'register'
                        ? 'Cadastre-se gratuitamente ou entre direto com sua conta Google.'
                        : 'Informe o e-mail cadastrado para receber o link de redefinição.'}
                    </p>
                  </div>

                  {/* Quick Google Access */}
                  {mode !== 'reset' && (
                    <>
                      <button
                        type="button"
                        data-testid="google-signin-btn"
                        onClick={() => void handleGoogleClick()}
                        disabled={isBusy}
                        className="w-full inline-flex items-center justify-center gap-2.5 h-11 px-4 rounded-xl border border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#1C2332] hover:bg-[#EEF2F7] dark:hover:bg-[#252F42] text-[#171A21] dark:text-[#F8FAFC] text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D93848]"
                      >
                        {submittingAction === 'google' ? (
                          <Loader2
                            className="w-4 h-4 animate-spin shrink-0"
                            aria-hidden="true"
                          />
                        ) : (
                          <GoogleIcon />
                        )}
                        <span>
                          {submittingAction === 'google'
                            ? 'Conectando com Google...'
                            : 'Continuar com Google'}
                        </span>
                      </button>

                      <div className="relative my-3.5 flex items-center">
                        <div className="flex-1 border-t border-[#E2E8F0] dark:border-[#262E3E]" />
                        <span className="px-3 text-[11px] text-[#64748B] dark:text-[#94A3B8] whitespace-nowrap">
                          ou com e-mail e senha
                        </span>
                        <div className="flex-1 border-t border-[#E2E8F0] dark:border-[#262E3E]" />
                      </div>

                      {/* Segmented Tabs: Entrar / Criar conta */}
                      <div
                        role="tablist"
                        aria-label="Modo de acesso"
                        className="grid grid-cols-2 gap-1 p-1 mb-3.5 rounded-xl bg-[#F1F5F9] dark:bg-[#111620] border border-[#E2E8F0] dark:border-[#232B3B]"
                      >
                        <button
                          type="button"
                          role="tab"
                          aria-selected={mode === 'login'}
                          data-testid="auth-tab-login"
                          onClick={() => setMode('login')}
                          className={`h-10 sm:h-9 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                            mode === 'login'
                              ? 'bg-white dark:bg-[#1E2636] text-[#171A21] dark:text-[#F8FAFC] shadow-xs'
                              : 'text-[#5A6375] dark:text-[#94A3B8] hover:text-[#171A21] dark:hover:text-[#F1F5F9]'
                          }`}
                        >
                          Entrar
                        </button>
                        <button
                          type="button"
                          role="tab"
                          aria-selected={mode === 'register'}
                          data-testid="auth-tab-register"
                          onClick={() => setMode('register')}
                          className={`h-10 sm:h-9 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                            mode === 'register'
                              ? 'bg-white dark:bg-[#1E2636] text-[#171A21] dark:text-[#F8FAFC] shadow-xs'
                              : 'text-[#5A6375] dark:text-[#94A3B8] hover:text-[#171A21] dark:hover:text-[#F1F5F9]'
                          }`}
                        >
                          Criar conta
                        </button>
                      </div>
                    </>
                  )}

                  {/* Form Feedback Alerts */}
                  {formError && (
                    <div
                      role="alert"
                      data-testid="auth-form-error"
                      className="mb-4 flex items-start gap-2.5 p-3 rounded-xl border border-[#EF4444]/40 bg-[#FEF2F2] dark:bg-[#2D161A] text-xs text-[#B91C1C] dark:text-[#FCA5A5] leading-relaxed"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{formError}</span>
                    </div>
                  )}

                  {formSuccess && (
                    <div
                      role="status"
                      data-testid="auth-form-success"
                      className="mb-4 flex items-start gap-2.5 p-3 rounded-xl border border-[#159A6E]/35 bg-[#ECFDF5] dark:bg-[#132922] text-xs text-[#065F46] dark:text-[#A7F3D0] leading-relaxed"
                    >
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{formSuccess}</span>
                    </div>
                  )}

                  {/* Email & Password Form */}
                  <form onSubmit={(e) => void handleFormSubmit(e)} noValidate className="space-y-3">
                    {mode === 'register' && (
                      <div>
                        <label
                          htmlFor="auth-name"
                          className="block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1] mb-1"
                        >
                          Nome completo
                        </label>
                        <input
                          id="auth-name"
                          data-testid="auth-name-input"
                          type="text"
                          autoComplete="name"
                          maxLength={80}
                          value={displayName}
                          onChange={(e) => setDisplayName(e.target.value)}
                          placeholder="Seu nome"
                          aria-invalid={Boolean(fieldErrors.displayName)}
                          aria-describedby={
                            fieldErrors.displayName ? 'auth-name-error' : undefined
                          }
                          className="w-full h-11 sm:h-10 px-3.5 rounded-xl border border-[#CBD5E1] dark:border-[#2E384D] bg-white dark:bg-[#111620] text-sm text-[#171A21] dark:text-[#F8FAFC] placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] focus:outline-none focus:border-[#D93848]"
                        />
                        {fieldErrors.displayName && (
                          <p
                            id="auth-name-error"
                            className="mt-1 text-xs text-[#DC2626] dark:text-[#F87171]"
                          >
                            {fieldErrors.displayName}
                          </p>
                        )}
                      </div>
                    )}

                    <div>
                      <label
                        htmlFor="auth-email"
                        className="block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1] mb-1"
                      >
                        E-mail
                      </label>
                      <input
                        id="auth-email"
                        data-testid="auth-email-input"
                        type="email"
                        autoComplete="email"
                        maxLength={160}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="voce@exemplo.com"
                        aria-invalid={Boolean(fieldErrors.email)}
                        aria-describedby={
                          fieldErrors.email ? 'auth-email-error' : undefined
                        }
                        className="w-full h-11 sm:h-10 px-3.5 rounded-xl border border-[#CBD5E1] dark:border-[#2E384D] bg-white dark:bg-[#111620] text-sm text-[#171A21] dark:text-[#F8FAFC] placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] focus:outline-none focus:border-[#D93848]"
                      />
                      {fieldErrors.email && (
                        <p
                          id="auth-email-error"
                          className="mt-1 text-xs text-[#DC2626] dark:text-[#F87171]"
                        >
                          {fieldErrors.email}
                        </p>
                      )}
                    </div>

                    {mode !== 'reset' && (
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label
                            htmlFor="auth-password"
                            className="block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1]"
                          >
                            Senha
                          </label>
                          {mode === 'login' && (
                            <button
                              type="button"
                              data-testid="auth-forgot-password-btn"
                              onClick={() => setMode('reset')}
                              className="text-xs font-medium text-[#D93848] dark:text-[#F87171] hover:underline cursor-pointer"
                            >
                              Esqueci minha senha
                            </button>
                          )}
                        </div>
                        <div className="relative">
                          <input
                            id="auth-password"
                            data-testid="auth-password-input"
                            type={showPassword ? 'text' : 'password'}
                            autoComplete={
                              mode === 'login'
                                ? 'current-password'
                                : 'new-password'
                            }
                            maxLength={128}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            aria-invalid={Boolean(fieldErrors.password)}
                            aria-describedby={
                              fieldErrors.password ? 'auth-password-error' : undefined
                            }
                            className="w-full h-11 sm:h-10 pl-3.5 pr-11 rounded-xl border border-[#CBD5E1] dark:border-[#2E384D] bg-white dark:bg-[#111620] text-sm text-[#171A21] dark:text-[#F8FAFC] placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] focus:outline-none focus:border-[#D93848]"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label={
                              showPassword ? 'Ocultar senha' : 'Mostrar senha'
                            }
                            className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-9 h-9 rounded-lg text-[#64748B] dark:text-[#94A3B8] hover:text-[#171A21] dark:hover:text-[#F8FAFC] cursor-pointer"
                          >
                            {showPassword ? (
                              <EyeOff className="w-4 h-4" aria-hidden="true" />
                            ) : (
                              <Eye className="w-4 h-4" aria-hidden="true" />
                            )}
                          </button>
                        </div>
                        {fieldErrors.password && (
                          <p
                            id="auth-password-error"
                            className="mt-1 text-xs text-[#DC2626] dark:text-[#F87171]"
                          >
                            {fieldErrors.password}
                          </p>
                        )}
                        {mode === 'register' && password.length > 0 && (
                          <div className="mt-1.5">
                            <div className="grid grid-cols-4 gap-1">
                              {[1, 2, 3, 4].map((step) => (
                                <span
                                  key={step}
                                  className={`h-1 rounded-full transition-colors ${
                                    strength.score >= step
                                      ? strength.score <= 1
                                        ? 'bg-[#EF4444]'
                                        : strength.score === 2
                                        ? 'bg-[#F59E0B]'
                                        : 'bg-[#159A6E]'
                                      : 'bg-[#DCE1EA] dark:bg-[#273043]'
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="mt-1 block text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                              Força da senha: {strength.label}
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    {mode === 'register' && (
                      <div>
                        <label
                          htmlFor="auth-confirm-password"
                          className="block text-xs font-semibold text-[#334155] dark:text-[#CBD5E1] mb-1"
                        >
                          Confirmar senha
                        </label>
                        <div className="relative">
                          <input
                            id="auth-confirm-password"
                            data-testid="auth-confirm-password-input"
                            type={showConfirmPassword ? 'text' : 'password'}
                            autoComplete="new-password"
                            maxLength={128}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Repita sua senha"
                            aria-invalid={Boolean(fieldErrors.confirmPassword)}
                            aria-describedby={
                              fieldErrors.confirmPassword
                                ? 'auth-confirm-error'
                                : undefined
                            }
                            className="w-full h-11 sm:h-10 pl-3.5 pr-11 rounded-xl border border-[#CBD5E1] dark:border-[#2E384D] bg-white dark:bg-[#111620] text-sm text-[#171A21] dark:text-[#F8FAFC] placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] focus:outline-none focus:border-[#D93848]"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setShowConfirmPassword((prev) => !prev)
                            }
                            aria-label={
                              showConfirmPassword
                                ? 'Ocultar confirmação de senha'
                                : 'Mostrar confirmação de senha'
                            }
                            className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-9 h-9 rounded-lg text-[#64748B] dark:text-[#94A3B8] hover:text-[#171A21] dark:hover:text-[#F8FAFC] cursor-pointer"
                          >
                            {showConfirmPassword ? (
                              <EyeOff className="w-4 h-4" aria-hidden="true" />
                            ) : (
                              <Eye className="w-4 h-4" aria-hidden="true" />
                            )}
                          </button>
                        </div>
                        {fieldErrors.confirmPassword && (
                          <p
                            id="auth-confirm-error"
                            className="mt-1 text-xs text-[#DC2626] dark:text-[#F87171]"
                          >
                            {fieldErrors.confirmPassword}
                          </p>
                        )}
                      </div>
                    )}

                    <button
                      type="submit"
                      data-testid="auth-submit-btn"
                      disabled={isBusy}
                      className="w-full inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-[#D93848] hover:bg-[#BE2B3A] active:bg-[#A62331] text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#D93848]"
                    >
                      {submittingAction === 'email' ||
                      submittingAction === 'reset' ? (
                        <Loader2
                          className="w-4 h-4 animate-spin shrink-0"
                          aria-hidden="true"
                        />
                      ) : null}
                      <span>
                        {mode === 'login'
                          ? 'Entrar no Estúdio'
                          : mode === 'register'
                          ? 'Criar conta e entrar'
                          : 'Enviar link de recuperação'}
                      </span>
                      {mode !== 'reset' && submittingAction === null && (
                        <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                      )}
                    </button>

                    {mode === 'reset' && (
                      <button
                        type="button"
                        data-testid="auth-back-to-login-btn"
                        onClick={() => setMode('login')}
                        className="w-full h-10 text-xs font-semibold text-[#5A6375] dark:text-[#94A3B8] hover:text-[#171A21] dark:hover:text-[#F8FAFC] transition-colors cursor-pointer"
                      >
                        Voltar para entrar na conta
                      </button>
                    )}
                  </form>

                  {/* Local / Offline Studio Bypass Option */}
                  <div className="mt-4 pt-3.5 border-t border-[#E2E8F0] dark:border-[#262E3E] text-center">
                    <button
                      type="button"
                      data-testid="guest-enter-btn"
                      onClick={onEnterStudio}
                      className="inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-lg text-xs font-semibold text-[#475569] dark:text-[#94A3B8] hover:text-[#171A21] dark:hover:text-[#F8FAFC] hover:bg-[#F3F6FA] dark:hover:bg-[#1E2636] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <span>Explorar sem conta (modo local)</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>
        </main>

        {/* Quiet Footer */}
        <footer className="pt-4 border-t border-[#DCE1EA] dark:border-[#232B3B] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#64748B] dark:text-[#94A3B8]">
          <span>Print3D Maker · Modelagem paramétrica para impressão 3D</span>
          <span>Exportação local em 3MF, STL e OBJ</span>
        </footer>
      </div>
    </div>
  );
}
