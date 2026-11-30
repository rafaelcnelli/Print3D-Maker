import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getPasswordStrength,
  getUserInitials,
  isValidEmailFormat,
  mapFirebaseAuthError,
  validateLoginInput,
  validateRegisterInput,
  validateResetEmailInput,
} from './authValidation';

test('isValidEmailFormat accepts standard emails and rejects malformed values', () => {
  assert.equal(isValidEmailFormat('maker@print3d.com.br'), true);
  assert.equal(isValidEmailFormat('  USER+tag@domain.io '), true);
  assert.equal(isValidEmailFormat(''), false);
  assert.equal(isValidEmailFormat('invalido'), false);
  assert.equal(isValidEmailFormat('user@domain'), false);
});

test('validateLoginInput validates email and minimum password length', () => {
  const empty = validateLoginInput({ email: '', password: '' });
  assert.equal(empty.valid, false);
  assert.ok(empty.errors.email);
  assert.ok(empty.errors.password);

  const shortPass = validateLoginInput({ email: 'ana@teste.com', password: '123' });
  assert.equal(shortPass.valid, false);
  assert.equal(shortPass.errors.email, undefined);
  assert.ok(shortPass.errors.password);

  const valid = validateLoginInput({ email: 'ana@teste.com', password: 'segredo123' });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('validateRegisterInput checks name, email, password, and password confirmation', () => {
  const mismatch = validateRegisterInput({
    displayName: 'Rafael Nelli',
    email: 'rafael@teste.com',
    password: 'Password1!',
    confirmPassword: 'Password2!',
  });
  assert.equal(mismatch.valid, false);
  assert.ok(mismatch.errors.confirmPassword);

  const shortName = validateRegisterInput({
    displayName: 'A',
    email: 'rafael@teste.com',
    password: 'Password1!',
    confirmPassword: 'Password1!',
  });
  assert.equal(shortName.valid, false);
  assert.ok(shortName.errors.displayName);

  const ok = validateRegisterInput({
    displayName: '  Maria   Clara  ',
    email: 'maria@teste.com',
    password: 'Password1!',
    confirmPassword: 'Password1!',
  });
  assert.equal(ok.valid, true);
  assert.deepEqual(ok.errors, {});
});

test('validateResetEmailInput checks empty and invalid email addresses', () => {
  assert.equal(validateResetEmailInput('').valid, false);
  assert.equal(validateResetEmailInput('sem-arroba').valid, false);
  assert.equal(validateResetEmailInput('usuario@exemplo.com').valid, true);
});

test('getPasswordStrength computes realistic scores from 0 to 4', () => {
  assert.equal(getPasswordStrength('').score, 0);
  assert.equal(getPasswordStrength('1234').score, 1);
  assert.equal(getPasswordStrength('abcdef').score, 1);
  assert.equal(getPasswordStrength('abcdefgh').score, 2);
  assert.equal(getPasswordStrength('Abcdefgh').score, 3);
  assert.equal(getPasswordStrength('Abcdef12!').score, 4);
});

test('getUserInitials builds initials from display name or falls back to email', () => {
  assert.equal(getUserInitials('Rafael Nelli', 'r@test.com'), 'RN');
  assert.equal(getUserInitials('Mariana', 'm@test.com'), 'MA');
  assert.equal(getUserInitials('', 'print3d@test.com'), 'PR');
  assert.equal(getUserInitials(null, null), 'P3');
});

test('mapFirebaseAuthError translates Firebase Auth codes to user-friendly Portuguese', () => {
  assert.match(
    mapFirebaseAuthError({ code: 'auth/invalid-credential' }),
    /incorretos/i
  );
  assert.match(
    mapFirebaseAuthError({ code: 'auth/email-already-in-use' }),
    /cadastrado/i
  );
  assert.match(
    mapFirebaseAuthError({ code: 'auth/popup-closed-by-user' }),
    /cancelado/i
  );
  assert.match(
    mapFirebaseAuthError({ code: 'auth/operation-not-allowed' }),
    /Continuar com Google/i
  );
});
