# NanoBloom — Zero-Dependency Node.js Bloom Filter Engine

A space-efficient probabilistic set-membership filter in pure Node.js featuring optimal bit-array sizing, Kirsch-Mitzenmacher SHA-256 double hashing, zero false negatives, and theoretical false-positive estimation.

## Architecture & Modules
- **Probabilistic Filter (`bloom.js`)**: `BloomFilter` with `Uint8Array` bitset packing, double-hashing index projection, `mightContain()` lookup, and false-positive rate telemetry.
- **Automated Regression Suite (`bloom.test.js`)**: `node:test` verification guaranteeing 0% false negatives across 1,000 keys and validating empirical false-positive bounds.
