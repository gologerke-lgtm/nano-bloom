const crypto = require("node:crypto");

class BloomFilter {
  constructor(expectedItems = 1000, falsePositiveRate = 0.01) {
    if (expectedItems <= 0) throw new Error("expectedItems must be > 0");
    if (falsePositiveRate <= 0 || falsePositiveRate >= 1) {
      throw new Error("falsePositiveRate must be between 0 and 1");
    }

    // Optimal bit count m = -(n * ln(p)) / (ln(2)^2)
    this.bitCount = Math.ceil((-expectedItems * Math.log(falsePositiveRate)) / Math.LN2 ** 2);
    // Optimal hash functions k = (m / n) * ln(2)
    this.hashCount = Math.max(1, Math.round((this.bitCount / expectedItems) * Math.LN2));
    this.bits = new Uint8Array(Math.ceil(this.bitCount / 8));
    this.inserted = 0;
  }

  _hashes(item) {
    const digest = crypto.createHash("sha256").update(String(item)).digest();
    const h1 = digest.readUInt32BE(0);
    const h2 = digest.readUInt32BE(4) || 1;
    const positions = [];
    for (let i = 0; i < this.hashCount; i++) {
      // Kirsch-Mitzenmacher double hashing: (h1 + i * h2) mod m
      const idx = ((h1 + Math.imul(i, h2)) >>> 0) % this.bitCount;
      positions.push(idx);
    }
    return positions;
  }

  add(item) {
    for (const idx of this._hashes(item)) {
      this.bits[idx >>> 3] |= 1 << (idx & 7);
    }
    this.inserted += 1;
    return this;
  }

  mightContain(item) {
    for (const idx of this._hashes(item)) {
      if ((this.bits[idx >>> 3] & (1 << (idx & 7))) === 0) {
        return false; // Guaranteed not in set
      }
    }
    return true; // Probably in set
  }

  estimatedFalsePositiveRate() {
    // (1 - e^(-k * n / m))^k
    const prob = (1 - Math.exp((-this.hashCount * this.inserted) / this.bitCount)) ** this.hashCount;
    return Number(prob.toFixed(6));
  }
}

if (require.main === module) {
  const filter = new BloomFilter(5000, 0.01);
  for (let i = 0; i < 5000; i++) {
    filter.add(`tx-hash-${i}`);
  }

  let falsePositives = 0;
  for (let i = 5000; i < 10000; i++) {
    if (filter.mightContain(`tx-hash-${i}`)) falsePositives++;
  }

  console.log("Bit Array Size:", filter.bitCount, "bits (", filter.bits.byteLength, "bytes)");
  console.log("Hash Functions (k):", filter.hashCount);
  console.log("Contains tx-hash-42 (inserted):", filter.mightContain("tx-hash-42"));
  console.log("Observed False Positives (5000 unseen keys):", `${falsePositives}/5000 (${((falsePositives / 5000) * 100).toFixed(2)}%)`);
  console.log("Theoretical FP Rate:", filter.estimatedFalsePositiveRate());
}

module.exports = { BloomFilter };
