import test from 'node:test';
import assert from 'node:assert/strict';
import { computeTreeProgressFromOrders, computeTreeProgressFromPoints } from './treeGame';

test('computeTreeProgressFromPoints unlocks levels and ornaments monotonically', () => {
  const level1 = computeTreeProgressFromPoints(25, 250_000, 1);
  assert.equal(level1.level.level, 1);
  assert.equal(level1.unlockedOrnaments.length, 1); // ribbon at 20 pts
  assert.equal(level1.nextOrnament?.id, 'orn-ball-red');

  const level3 = computeTreeProgressFromPoints(180, 1_800_000, 3);
  assert.equal(level3.level.level, 3);
  assert.equal(level3.unlockedOrnaments.length, 6);
  assert.equal(level3.availableRewards.find((r) => r.code === 'FREE_DELIVERY')?.unlocked, true);

  const level5 = computeTreeProgressFromPoints(550, 5_500_000, 6);
  assert.equal(level5.level.level, 5);
  assert.equal(level5.unlockedOrnaments.length, 10);
  assert.equal(level5.nextLevel, null);
});

test('computeTreeProgressFromOrders excludes cancelled and refunded orders accurately', () => {
  const progress = computeTreeProgressFromOrders([
    { grandTotal: 1_500_000, status: 'delivered', paymentStatus: 'paid' }, // 150 pts
    { grandTotal: 2_000_000, status: 'cancelled', paymentStatus: 'refunded' }, // excluded
    { grandTotal: 1_000_000, status: 'refunded', paymentStatus: 'refunded' }, // excluded
    { grandTotal: 500_000, status: 'confirmed', paymentStatus: 'cod_pending' }, // 50 pts
  ]);

  assert.equal(progress.points, 200);
  assert.equal(progress.eligibleOrderCount, 2);
  assert.equal(progress.lifetimeSpent, 2_000_000);
  assert.equal(progress.level.level, 3);
});
