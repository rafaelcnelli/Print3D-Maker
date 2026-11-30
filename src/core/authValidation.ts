export interface AuthFieldErrors {
  displayName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export interface AuthValidationResult {
  valid: boolean;
  errors: AuthFieldErrors;
}

export interface PasswordStrengthResult {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
}

export const AUTH_DISPLAY_NAME_MIN = 2;
export const AUTH_DISPLAY_NAME_MAX = 80;
export const AUTH_EMAIL_MAX = 160;
export const AUTH_PASSWORD_MIN = 6;
export const AUTH_PASSWORD_MAX = 128;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeAuthEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function normalizeDisplayName(name: string): string {
  return name.trim().replace(/\s+/g, ' ');
}

export function isValidEmailFormat(email: string): boolean {
  const clean = normalizeAuthEmail(email);
  return clean.length >= 3 && clean.length <= AUTH_EMAIL_MAX && EMAIL_PATTERN.test(clean);
}

export function validateLoginInput(input: {
  email: string;
  password: string;
}): AuthValidationResult {
  const errors: AuthFieldErrors = {};
  const cleanEmail = normalizeAuthEmail(input.email);

  if (!cleanEmail) {
    errors.email = 'Informe seu e-mail.';
  } else if (!isValidEmailFormat(cleanEmail)) {
    errors.email = 'Digite um e-mail válido.';
  }

  if (!input.password) {
    errors.password = 'Informe sua senha.';
  } else if (input.password.length < AUTH_PASSWORD_MIN) {
    errors.password = `A senha deve ter pelo menos ${AUTH_PASSWORD_MIN} caracteres.`;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateRegisterInput(input: {
  displayName: string;
  email: string;
  password: string;
  confirmPassword: string;
}): AuthValidationResult {
  const errors: AuthFieldErrors = {};
  const cleanName = normalizeDisplayName(input.displayName);
  const cleanEmail = normalizeAuthEmail(input.email);

  if (!cleanName) {
    errors.displayName = 'Informe seu nome.';
  } else if (cleanName.length < AUTH_DISPLAY_NAME_MIN) {
    errors.displayName = `O nome precisa ter pelo menos ${AUTH_DISPLAY_NAME_MIN} letras.`;
  } else if (cleanName.length > AUTH_DISPLAY_NAME_MAX) {
    errors.displayName = `O nome pode ter no máximo ${AUTH_DISPLAY_NAME_MAX} caracteres.`;
  }

  if (!cleanEmail) {
    errors.email = 'Informe seu e-mail.';
  } else if (!isValidEmailFormat(cleanEmail)) {
    errors.email = 'Digite um e-mail válido.';
  }

  if (!input.password) {
    errors.password = 'Crie uma senha.';
  } else if (input.password.length < AUTH_PASSWORD_MIN) {
    errors.password = `A senha deve ter no mínimo ${AUTH_PASSWORD_MIN} caracteres.`;
  } else if (input.password.length > AUTH_PASSWORD_MAX) {
    errors.password = `A senha pode ter no máximo ${AUTH_PASSWORD_MAX} caracteres.`;
  }

  if (!input.confirmPassword) {
    errors.confirmPassword = 'Confirme sua senha.';
  } else if (input.password !== input.confirmPassword) {
    errors.confirmPassword = 'As senhas não coincidem.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateResetEmailInput(email: string): {
  valid: boolean;
  error?: string;
} {
  const clean = normalizeAuthEmail(email);
  if (!clean) {
    return { valid: false, error: 'Informe o e-mail da sua conta.' };
  }
  if (!isValidEmailFormat(clean)) {
    return { valid: false, error: 'Digite um e-mail válido.' };
  }
  return { valid: true };
}

export function getPasswordStrength(password: string): PasswordStrengthResult {
  if (!password) {
    return { score: 0, label: 'Mínimo 6 caracteres' };
  }
  if (password.length < AUTH_PASSWORD_MIN) {
    return { score: 1, label: 'Muito curta' };
  }
  let checks = 1;
  if (password.length >= 8) checks += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) checks += 1;
  if (/[0-9]/.test(password) || /[^A-Za-z0-9]/.test(password)) checks += 1;

  if (checks <= 1) return { score: 1, label: 'Fraca' };
  if (checks === 2) return { score: 2, label: 'Razoável' };
  if (checks === 3) return { score: 3, label: 'Boa' };
  return { score: 4, label: 'Forte' };
}

export function getUserInitials(
  displayName?: string | null,
  email?: string | null
): string {
  const cleanName = normalizeDisplayName(displayName ?? '');
  if (cleanName) {
    const parts = cleanName.split(' ').filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return cleanName.slice(0, 2).toUpperCase();
  }
  const cleanEmail = normalizeAuthEmail(email ?? '');
  if (cleanEmail) {
    return cleanEmail.slice(0, 2).toUpperCase();
  }
  return 'P3';
}

export function mapFirebaseAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code ?? '')
      : '';

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'E-mail ou senha incorretos. Verifique seus dados e tente novamente.';
    case 'auth/email-already-in-use':
      return 'Este e-mail já está cadastrado. Tente entrar na sua conta.';
    case 'auth/weak-password':
      return 'A senha é muito fraca. Use pelo menos 6 caracteres.';
    case 'auth/invalid-email':
      return 'O formato do e-mail informado não é válido.';
    case 'auth/user-disabled':
      return 'Esta conta foi desativada. Entre em contato com o suporte.';
    case 'auth/too-many-requests':
      return 'Muitas tentativas seguidas. Aguarde alguns instantes antes de tentar novamente.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'O acesso com Google foi cancelado antes de concluir.';
    case 'auth/popup-blocked':
      return 'O navegador bloqueou a janela do Google. Permita pop-ups para este site e tente novamente.';
    case 'auth/network-request-failed':
      return 'Sem conexão com a internet. Você pode usar o estúdio em modo local offline.';
    case 'auth/operation-not-allowed':
      return 'O login por e-mail e senha ainda não está ativado neste projeto Firebase. Use o botão Continuar com Google ou ative E-mail/Senha no Console do Firebase.';
    case 'auth/unauthorized-domain':
      return 'Este domínio ainda não está autorizado para login no Firebase Authentication.';
    case 'auth/account-exists-with-different-credential':
      return 'Já existe uma conta cadastrada com este e-mail usando outro método de acesso.';
    case 'auth/firebase-not-configured':
      return 'A autenticação Firebase não está configurada nesta publicação. Use "Explorar sem conta (modo local)" ou configure as variáveis VITE_FIREBASE_*.';
    default:
      return 'Não foi possível concluir a autenticação. Tente novamente em instantes.';
  }
}
