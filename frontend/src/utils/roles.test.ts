import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeRole,
  isRoleAllowed,
  getHomePathForRole,
  ROLE_HOME_PATH,
  ROLE_LABELS,
} from './roles.ts';

test('normalizeRole trims, lowercases, and accepts valid roles only', () => {
  assert.equal(normalizeRole('admin'), 'admin');
  assert.equal(normalizeRole('  TECH  '), 'tech');
  assert.equal(normalizeRole('User'), 'user');
  assert.equal(normalizeRole('superadmin'), null);
  assert.equal(normalizeRole(''), null);
  assert.equal(normalizeRole(null), null);
  assert.equal(normalizeRole(undefined), null);
});

test('isRoleAllowed enforces strict separation between user, tech, and admin', () => {
  assert.equal(isRoleAllowed('admin', ['admin']), true);
  assert.equal(isRoleAllowed('tech', ['admin']), false);
  assert.equal(isRoleAllowed('user', ['admin']), false);

  assert.equal(isRoleAllowed('tech', ['tech']), true);
  assert.equal(isRoleAllowed('admin', ['tech']), false);
  assert.equal(isRoleAllowed('user', ['tech']), false);

  assert.equal(isRoleAllowed('user', ['user']), true);
  assert.equal(isRoleAllowed('tech', ['user']), false);
  assert.equal(isRoleAllowed('admin', ['user']), false);

  // Shared route allowing all valid roles
  assert.equal(isRoleAllowed('user', ['user', 'tech', 'admin']), true);
  assert.equal(isRoleAllowed('tech', ['user', 'tech', 'admin']), true);
  assert.equal(isRoleAllowed('admin', ['user', 'tech', 'admin']), true);
  assert.equal(isRoleAllowed('guest', ['user', 'tech', 'admin']), false);
});

test('getHomePathForRole returns isolated home paths and login fallback', () => {
  assert.equal(getHomePathForRole('user'), '/users/userpage');
  assert.equal(getHomePathForRole('tech'), '/technician/home');
  assert.equal(getHomePathForRole('admin'), '/admin/dashboard');
  assert.equal(getHomePathForRole('invalid'), '/auth/login');
  assert.equal(getHomePathForRole(null), '/auth/login');

  // Ensure every role maps to a unique home path
  const paths = Object.values(ROLE_HOME_PATH);
  assert.equal(new Set(paths).size, 3);
  assert.equal(Object.keys(ROLE_LABELS).length, 3);
});
