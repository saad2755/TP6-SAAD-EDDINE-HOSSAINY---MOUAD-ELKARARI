import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateUniversityEmail,
  validatePassword,
  getAllowedEmailDomains
} from '../src/utils/validators.js';
import {
  computeVoteStats,
  formatEventPrice,
  translateFirebaseError
} from '../src/utils/formatters.js';

test('validateUniversityEmail accepte les domaines universitaires autorisés', () => {
  assert.equal(validateUniversityEmail('salma.elamrani@um6p.ma').valid, true);
  assert.equal(validateUniversityEmail('ETUDIANT@ETU.UM6P.MA').normalizedEmail, 'etudiant@etu.um6p.ma');
  assert.equal(validateUniversityEmail('karim@uca.ac.ma').valid, true);
});

test('validateUniversityEmail refuse les domaines grand public ou invalides', () => {
  assert.equal(validateUniversityEmail('etudiant@gmail.com').valid, false);
  assert.equal(validateUniversityEmail('invalide').valid, false);
  assert.equal(validateUniversityEmail('').valid, false);
  assert.equal(validateUniversityEmail('fakeum6p.ma@evil.com').valid, false);
});

test('getAllowedEmailDomains parse correctement une liste CSV', () => {
  assert.deepEqual(getAllowedEmailDomains('um6p.ma, ensa.ac.ma '), ['um6p.ma', 'ensa.ac.ma']);
});

test('validatePassword exige au moins 6 caractères', () => {
  assert.equal(validatePassword('12345').valid, false);
  assert.equal(validatePassword('123456').valid, true);
});

test('computeVoteStats calcule correctement les totaux et pourcentages', () => {
  assert.deepEqual(computeVoteStats(0, 0), { total: 0, yesPercent: 50, noPercent: 50 });
  assert.deepEqual(computeVoteStats(100, 20), { total: 120, yesPercent: 83, noPercent: 17 });
});

test('formatEventPrice formate Gratuit ou le montant en MAD', () => {
  assert.equal(formatEventPrice(true, 100), 'Gratuit');
  assert.equal(formatEventPrice(false, 100), '100 MAD');
  assert.equal(formatEventPrice(false, 0), 'Gratuit');
});

test('translateFirebaseError traduit les erreurs Auth courantes', () => {
  assert.match(
    translateFirebaseError({ code: 'auth/email-already-in-use' }),
    /existe déjà/i
  );
  assert.match(
    translateFirebaseError({ code: 'auth/invalid-credential' }),
    /incorrect/i
  );
});
