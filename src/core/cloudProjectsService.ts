import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type { BuildPlateSize, ProjectConfig } from '../types/project';
import {
  base64ToUint8,
  normalizeLoadedConfig,
  sortSavedProjects,
  uint8ToBase64,
  type SavedProject,
} from './savedProjectsStore';

interface FirestoreImagePixels {
  width: number;
  height: number;
  rgbaBase64: string;
}

interface FirestoreProjectConfig extends Omit<ProjectConfig, 'imagePixels'> {
  imagePixels: FirestoreImagePixels | null;
}

interface FirestoreProjectDoc {
  id: string;
  ownerId: string;
  name: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
  config: FirestoreProjectConfig;
  buildPlate: BuildPlateSize;
}

function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (val !== undefined) {
        out[key] = stripUndefinedDeep(val);
      }
    }
    return out as T;
  }
  return value;
}

function toFirestoreConfig(config: ProjectConfig): FirestoreProjectConfig {
  const { imagePixels, ...rest } = config;
  return stripUndefinedDeep({
    ...rest,
    imagePixels: imagePixels
      ? {
          width: imagePixels.width,
          height: imagePixels.height,
          rgbaBase64: uint8ToBase64(imagePixels.rgba),
        }
      : null,
  });
}

function fromFirestoreConfig(raw: FirestoreProjectConfig): ProjectConfig {
  const { imagePixels, ...rest } = raw;
  return normalizeLoadedConfig({
    ...rest,
    imagePixels: imagePixels
      ? {
          width: imagePixels.width,
          height: imagePixels.height,
          rgba: base64ToUint8(imagePixels.rgbaBase64),
        }
      : null,
  });
}

function resolveProviderName(user: User): 'google' | 'password' {
  const usesGoogle = user.providerData.some(
    (item) => item.providerId === 'google.com'
  );
  return usesGoogle ? 'google' : 'password';
}

export async function syncUserProfileDocument(user: User): Promise<void> {
  if (!db || !user.emailVerified || !user.email) {
    return;
  }
  const path = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  const displayName = (user.displayName?.trim() || user.email.split('@')[0] || 'Maker').slice(0, 80);
  const email = user.email.slice(0, 160);
  const photoURL = user.photoURL ? user.photoURL.slice(0, 500) : undefined;
  const provider = resolveProviderName(user);

  try {
    const existingSnap = await getDoc(userRef);
    if (!existingSnap.exists()) {
      const payload: Record<string, unknown> = {
        uid: user.uid,
        displayName,
        email,
        provider,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (photoURL) {
        payload.photoURL = photoURL;
      }
      await setDoc(userRef, payload);
    } else {
      const payload: Record<string, unknown> = {
        displayName,
        email,
        provider,
        updatedAt: serverTimestamp(),
      };
      if (photoURL) {
        payload.photoURL = photoURL;
      }
      await updateDoc(userRef, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeUserProjects(
  user: User,
  onProjects: (projects: SavedProject[]) => void,
  onSyncError?: (error: unknown) => void
): () => void {
  if (!db) {
    return () => {};
  }
  const path = `users/${user.uid}/projects`;
  const projectsRef = collection(db, 'users', user.uid, 'projects');
  const q = query(projectsRef, where('ownerId', '==', user.uid));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: SavedProject[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data() as FirestoreProjectDoc;
        if (!data || !data.config || !data.buildPlate) return;
        const createdAt =
          data.createdAt instanceof Timestamp
            ? data.createdAt.toMillis()
            : Date.now();
        const updatedAt =
          data.updatedAt instanceof Timestamp
            ? data.updatedAt.toMillis()
            : createdAt;
        items.push({
          id: data.id || docSnap.id,
          name: data.name,
          createdAt,
          updatedAt,
          config: fromFirestoreConfig(data.config),
          buildPlate: { ...data.buildPlate },
        });
      });
      onProjects(sortSavedProjects(items));
    },
    (error) => {
      if (onSyncError) {
        onSyncError(error);
      }
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function saveCloudProject(
  user: User,
  project: SavedProject
): Promise<void> {
  if (!db || !user.emailVerified) {
    return;
  }
  await syncUserProfileDocument(user);

  const path = `users/${user.uid}/projects/${project.id}`;
  const projectRef = doc(db, 'users', user.uid, 'projects', project.id);
  const configPayload = toFirestoreConfig(project.config);
  const buildPlatePayload = stripUndefinedDeep({ ...project.buildPlate });
  const cleanName = project.name.trim().slice(0, 48);

  try {
    const existingSnap = await getDoc(projectRef);
    if (!existingSnap.exists()) {
      await setDoc(projectRef, {
        id: project.id,
        ownerId: user.uid,
        name: cleanName,
        config: configPayload,
        buildPlate: buildPlatePayload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(projectRef, {
        name: cleanName,
        config: configPayload,
        buildPlate: buildPlatePayload,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCloudProject(
  user: User,
  projectId: string
): Promise<void> {
  if (!db || !user.emailVerified) {
    return;
  }
  const path = `users/${user.uid}/projects/${projectId}`;
  try {
    await deleteDoc(doc(db, 'users', user.uid, 'projects', projectId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
