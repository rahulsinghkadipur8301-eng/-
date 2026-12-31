import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GOAL_TOTAL,
  POSTER_ARCHIVE_AFTER_MS,
  normalizeIndianPhone,
  todayIST,
  formatTimeIST,
  validDay,
  phaseForDay,
  shouldShowOpeningPoster,
  malaProgress,
  goalProgress,
  computeDailyHistory,
  isHttpsUrl,
  isValidDisplayName,
  safeDeviceId,
} from './domain.mjs';

test('IST date and phase boundary checks', () => {
  assert.equal(todayIST(Date.parse('2027-01-21T18:29:59.999Z')), '2027-01-21');
  assert.equal(todayIST(Date.parse('2027-01-21T18:30:00.000Z')), '2027-01-22');
  assert.equal(todayIST(Date.parse('2027-01-30T18:29:59.999Z')), '2027-01-30');
  assert.equal(todayIST(Date.parse('2027-01-30T18:30:00.000Z')), '2027-01-31');

  assert.equal(phaseForDay('2027-01-21'), 'practice');
  assert.equal(phaseForDay('2027-01-22'), 'event');
  assert.equal(phaseForDay('2027-01-30'), 'event');
  assert.equal(phaseForDay('2027-01-31'), 'after');

  assert.equal(formatTimeIST(Date.parse('2027-01-21T10:30:05.000Z')), '16:00:05 IST');
});

test('validDay accepts only today and yesterday in IST', () => {
  assert.equal(validDay('2027-01-30', Date.parse('2027-01-31T12:00:00Z')), true);
  assert.equal(validDay('2027-01-31', Date.parse('2027-01-31T12:00:00Z')), true);
  assert.equal(validDay('2027-01-29', Date.parse('2027-01-31T12:00:00Z')), false);
  assert.equal(validDay('2027-01-30', Date.parse('2027-02-01T00:00:00Z')), false);
  assert.equal(validDay('not-a-date', Date.parse('2027-01-31T12:00:00Z')), false);
});

test('Mala progress handles 0, 1, 107, 108, 109, 216, 217 cleanly', () => {
  assert.deepEqual(malaProgress(0), { total: 0, beadInRound: 0, completedMalas: 0, isCompleteRing: false });
  assert.deepEqual(malaProgress(1), { total: 1, beadInRound: 1, completedMalas: 0, isCompleteRing: false });
  assert.deepEqual(malaProgress(107), { total: 107, beadInRound: 107, completedMalas: 0, isCompleteRing: false });
  assert.deepEqual(malaProgress(108), { total: 108, beadInRound: 108, completedMalas: 1, isCompleteRing: true });
  assert.deepEqual(malaProgress(109), { total: 109, beadInRound: 1, completedMalas: 1, isCompleteRing: false });
  assert.deepEqual(malaProgress(216), { total: 216, beadInRound: 108, completedMalas: 2, isCompleteRing: true });
  assert.deepEqual(malaProgress(217), { total: 217, beadInRound: 1, completedMalas: 2, isCompleteRing: false });
});

test('10 million goal preserves counts above target while capping visual bar', () => {
  const below = goalProgress(9_999_999, GOAL_TOTAL);
  assert.equal(below.reached, false);
  assert.equal(below.count, 9_999_999);
  assert.ok(below.fillPercent < 100);

  const exact = goalProgress(10_000_000, GOAL_TOTAL);
  assert.equal(exact.reached, true);
  assert.equal(exact.count, 10_000_000);
  assert.equal(exact.fillPercent, 100);
  assert.equal(exact.displayPercent, '100.00%');

  const above = goalProgress(10_000_001, GOAL_TOTAL);
  assert.equal(above.reached, true);
  assert.equal(above.count, 10_000_001);
  assert.equal(above.fillPercent, 100);
});

test('computeDailyHistory separates phases and computes cumulative rounds', () => {
  const hist = computeDailyHistory({
    '2027-01-21': 50,
    '2027-01-22': 100,
    '2027-01-23': 70,
    '2027-01-31': 12,
  });
  assert.equal(hist.totalJap, 232);
  assert.equal(hist.totalMalas, 2);
  assert.equal(hist.practiceJap, 50);
  assert.equal(hist.eventJap, 170);
  assert.equal(hist.afterJap, 12);

  // Descending order: 31st first
  assert.equal(hist.rowsDescending[0].date, '2027-01-31');
  assert.equal(hist.rowsDescending[0].cumulativeMalas, 2);
  assert.equal(hist.rowsDescending[1].date, '2027-01-23');
  assert.equal(hist.rowsDescending[1].dayMalasCompleted, 1);
  assert.equal(hist.rowsDescending[2].date, '2027-01-22');
  assert.equal(hist.rowsDescending[2].dayMalasCompleted, 1);
  assert.equal(hist.rowsDescending[3].date, '2027-01-21');
  assert.equal(hist.rowsDescending[3].dayMalasCompleted, 0);
});

test('Indian phone normalization and validation', () => {
  assert.equal(normalizeIndianPhone('9876543210'), '+919876543210');
  assert.equal(normalizeIndianPhone('+91 98765-43210'), '+919876543210');
  assert.equal(normalizeIndianPhone('91(98765)43210'), '+919876543210');
  assert.equal(normalizeIndianPhone('5876543210'), null);
  assert.equal(normalizeIndianPhone('98765'), null);
  assert.equal(normalizeIndianPhone('+14155551234'), null);
});

test('Poster archival cutoff after 31 January 2027 IST', () => {
  assert.equal(shouldShowOpeningPoster(Date.parse('2027-01-31T18:29:59.000Z'), POSTER_ARCHIVE_AFTER_MS), true);
  assert.equal(shouldShowOpeningPoster(Date.parse('2027-01-31T18:30:00.000Z'), POSTER_ARCHIVE_AFTER_MS), false);
});

test('Validation helpers reject unsafe names, URLs, and device IDs', () => {
  assert.equal(isHttpsUrl('https://example.com/jap.html'), true);
  assert.equal(isHttpsUrl('http://localhost:3000/jap.html'), false);
  assert.equal(isHttpsUrl('javascript:alert(1)'), false);

  assert.equal(isValidDisplayName('अमित'), true);
  assert.equal(isValidDisplayName('Rahul'), true);
  assert.equal(isValidDisplayName('   '), false);
  assert.equal(isValidDisplayName('12345'), false);

  assert.equal(safeDeviceId('123e4567-e89b-42d3-a456-426614174000'), '123e4567-e89b-42d3-a456-426614174000');
  assert.equal(safeDeviceId('not-a-uuid'), null);
});
