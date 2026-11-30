import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveFirebaseConfig } from './firebaseConfigResolver';

test('resolveFirebaseConfig uses local file config when available', () => {
  const resolved = resolveFirebaseConfig(
    {
      projectId: 'demo-proj',
      appId: '1:123:web:abc',
      apiKey: 'demo-key-value',
      authDomain: 'demo-proj.firebaseapp.com',
      firestoreDatabaseId: 'custom-db',
    },
    {}
  );
  assert.ok(resolved);
  assert.equal(resolved.projectId, 'demo-proj');
  assert.equal(resolved.firestoreDatabaseId, 'custom-db');
});

test('resolveFirebaseConfig prefers VITE_FIREBASE_* environment variables over local config', () => {
  const resolved = resolveFirebaseConfig(
    {
      projectId: 'old-proj',
      appId: '1:111:web:old',
      apiKey: 'old-key',
    },
    {
      VITE_FIREBASE_PROJECT_ID: 'ci-proj',
      VITE_FIREBASE_APP_ID: '1:999:web:new',
      VITE_FIREBASE_API_KEY: 'ci-key',
      VITE_FIREBASE_FIRESTORE_DATABASE_ID: 'ci-db',
    }
  );
  assert.ok(resolved);
  assert.equal(resolved.projectId, 'ci-proj');
  assert.equal(resolved.appId, '1:999:web:new');
  assert.equal(resolved.apiKey, 'ci-key');
  assert.equal(resolved.authDomain, 'ci-proj.firebaseapp.com');
  assert.equal(resolved.firestoreDatabaseId, 'ci-db');
});

test('resolveFirebaseConfig returns null for missing or placeholder credentials', () => {
  assert.equal(resolveFirebaseConfig(null, null), null);
  assert.equal(
    resolveFirebaseConfig(
      {
        projectId: 'remixed-project-id',
        appId: 'YOUR_APP_ID',
        apiKey: 'YOUR_FIREBASE_API_KEY',
      },
      {}
    ),
    null
  );
});
