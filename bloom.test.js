const test = require("node:test");
const assert = require("node:assert/strict");
const { BloomFilter } = require("./bloom");

test("BloomFilter guarantees zero false negatives and keeps false positives near target rate", () => {
  const bf = new BloomFilter(1000, 0.01);
  for (let i = 0; i < 1000; i++) {
    bf.add(`user:${i}`);
  }

  // Zero false negatives allowed
  for (let i = 0; i < 1000; i++) {
    assert.equal(bf.mightContain(`user:${i}`), true);
  }

  // False positive rate on unseen items should stay well below 3%
  let fp = 0;
  for (let i = 1000; i < 3000; i++) {
    if (bf.mightContain(`user:${i}`)) fp++;
  }
  assert.ok(fp / 2000 < 0.03, `False positive rate too high: ${fp / 2000}`);
});
