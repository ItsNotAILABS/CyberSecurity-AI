# Medina Cryptographic Intelligence Service 0.1
Author of research: Alfredo Medina Hernandez; AI-assisted research and implementation. Public stateless verification only, no custody, no login, no signing, no stored keys, no proprietary data. Never send secrets. Inputs may be visible to infrastructure logging. No certification or production authorization claim.

## API
GET /api/health; GET /api/risk?n=64&t=0.6180339887498948&m=32&q=1.
POST /api/verify with application/json: {"type":"merkle-inclusion","leafDigest":"32-byte hex","root":"32-byte hex","index":0,"size":1,"path":[]} or {"type":"ed25519","publicKey":"32-byte raw hex","signature":"64-byte hex","messageHex":"public bytes hex"}.
Merkle leafDigest is SHA256(0x00 || leaf bytes); path ordered leaf to root, RFC 9162 shape. No root provenance implied. Ed25519 verifies raw bytes, not claims, issuer, expiration or replay protection.
Run npm test; deploy this directory as its own Vercel project with framework Other and public output. All code uses Node crypto. See WORKING-PAPER.md. Before critical production use: independent audit, distributed abuse limits, tenant identity and durable authenticated root/key registry. Never use this as a sole authorization oracle.
