export interface FirebaseClientConfig {
  projectId: string;
  appId: string;
  apiKey: string;
  authDomain?: string;
  firestoreDatabaseId?: string;
  storageBucket?: string;
  messagingSenderId?: string;
  measurementId?: string;
}

export interface FirebaseEnvInput {
  VITE_FIREBASE_API_KEY?: string;
  VITE_FIREBASE_AUTH_DOMAIN?: string;
  VITE_FIREBASE_PROJECT_ID?: string;
  VITE_FIREBASE_STORAGE_BUCKET?: string;
  VITE_FIREBASE_MESSAGING_SENDER_ID?: string;
  VITE_FIREBASE_APP_ID?: string;
  VITE_FIREBASE_FIRESTORE_DATABASE_ID?: string;
  VITE_FIREBASE_MEASUREMENT_ID?: string;
}

function cleanString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function isPlaceholderValue(value: string): boolean {
  if (!value) return true;
  const upper = value.toUpperCase();
  return (
    upper.startsWith('YOUR_') ||
    upper.startsWith('MY_') ||
    value === 'remixed-project-id'
  );
}

export function resolveFirebaseConfig(
  localFileConfig: Partial<FirebaseClientConfig> | null | undefined,
  envInput: FirebaseEnvInput | null | undefined
): FirebaseClientConfig | null {
  const fileCfg = localFileConfig ?? {};
  const envCfg = envInput ?? {};

  const apiKey =
    cleanString(envCfg.VITE_FIREBASE_API_KEY) || cleanString(fileCfg.apiKey);
  const projectId =
    cleanString(envCfg.VITE_FIREBASE_PROJECT_ID) || cleanString(fileCfg.projectId);
  const appId =
    cleanString(envCfg.VITE_FIREBASE_APP_ID) || cleanString(fileCfg.appId);

  if (
    isPlaceholderValue(apiKey) ||
    isPlaceholderValue(projectId) ||
    isPlaceholderValue(appId)
  ) {
    return null;
  }

  const authDomain =
    cleanString(envCfg.VITE_FIREBASE_AUTH_DOMAIN) ||
    cleanString(fileCfg.authDomain) ||
    `${projectId}.firebaseapp.com`;

  const firestoreDatabaseId =
    cleanString(envCfg.VITE_FIREBASE_FIRESTORE_DATABASE_ID) ||
    cleanString(fileCfg.firestoreDatabaseId);

  const storageBucket =
    cleanString(envCfg.VITE_FIREBASE_STORAGE_BUCKET) ||
    cleanString(fileCfg.storageBucket);

  const messagingSenderId =
    cleanString(envCfg.VITE_FIREBASE_MESSAGING_SENDER_ID) ||
    cleanString(fileCfg.messagingSenderId);

  const measurementId =
    cleanString(envCfg.VITE_FIREBASE_MEASUREMENT_ID) ||
    cleanString(fileCfg.measurementId);

  return {
    apiKey,
    projectId,
    appId,
    authDomain,
    ...(firestoreDatabaseId ? { firestoreDatabaseId } : {}),
    ...(storageBucket ? { storageBucket } : {}),
    ...(messagingSenderId ? { messagingSenderId } : {}),
    ...(measurementId ? { measurementId } : {}),
  };
}
