// Fastest Bulk IBAN Checksum Validator — make.fun entry.
// One pass over the input bytes: spaces skipped, a-z upper-cased as they
// come. The mod-97 number is built in rearranged order directly: chars
// from position 4 onward feed the running remainder as scanned, then the
// first four chars (kept aside) are appended at end of line. The
// remainder is reduced whenever it passes 10^7, so it always stays an
// exact small integer. No BigInt, no regex, no per-line strings except
// the answer lines. Node 22 standard library only.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';

let buf;
let outPath = null;
try {
  const f = readdirSync('/input').find((x) => x.endsWith('.in'));
  if (f === undefined) throw 0;
  buf = readFileSync('/input/' + f);
  outPath = '/output/' + f.slice(0, -3) + '.out';
} catch {
  buf = readFileSync(0); // sample-pipe fallback; grading never hits it
}

const out = [];
const n = buf.length;
let pos = 0; // non-space chars seen on this line
let cc0 = 0, cc1 = 0; // first two chars, upper-cased (0 = none/invalid)
let lead = 0; // how many of the first two chars are A-Z (0, 1 or 2, in order)
let ok = true; // pattern so far: [A-Z]{2}\d{2}[A-Z0-9]+
let rem = 0; // running mod-97 remainder over chars from position 4 on
let v0 = 0, v1 = 0, v2 = 0, v3 = 0; // numeric values of first four chars
let l0 = false, l1 = false; // first two are letters (two-digit values)

function finalRem() {
  // Append the first four chars (two letters, two check digits) to the
  // suffix remainder, completing the rearranged mod-97 number.
  let r = rem % 97;
  r = (r * 100 + v0) % 97;
  r = (r * 100 + v1) % 97;
  r = (r * 10 + v2) % 97;
  return (r * 10 + v3) % 97;
}

function endLine() {
  if (lead < 2) {
    out.push('XX INVALID\n');
  } else if (ok && pos >= 15 && pos <= 34 && finalRem() === 1) {
    out.push(String.fromCharCode(cc0, cc1) + ' VALID\n');
  } else {
    out.push(String.fromCharCode(cc0, cc1) + ' INVALID\n');
  }
  pos = 0; cc0 = 0; cc1 = 0; lead = 0; ok = true; rem = 0;
  v0 = 0; v1 = 0; v2 = 0; v3 = 0; l0 = false; l1 = false;
}

for (let i = 0; i < n; i++) {
  const b = buf[i];
  if (b === 10) { endLine(); continue; } // LF
  if (b === 32) continue; // space: stripped
  // Upper-case a-z; everything else passes through unchanged.
  const c = b >= 97 && b <= 122 ? b - 32 : b;
  const isLetter = c >= 65 && c <= 90;
  const isDigit = c >= 48 && c <= 57;
  const val = isLetter ? c - 55 : c - 48; // A-Z -> 10-35, 0-9 -> 0-9
  if (pos === 0) {
    cc0 = c; v0 = val; l0 = isLetter;
    if (isLetter) lead = 1; else ok = false;
  } else if (pos === 1) {
    cc1 = c; v1 = val; l1 = isLetter;
    if (isLetter && lead === 1) lead = 2; else ok = false;
  } else if (pos === 2) {
    v2 = val;
    if (!isDigit) ok = false;
  } else if (pos === 3) {
    v3 = val;
    if (!isDigit) ok = false;
  } else {
    if (!isLetter && !isDigit) ok = false;
    else {
      rem = isLetter ? rem * 100 + val : rem * 10 + val;
      if (rem > 10000000) rem %= 97;
    }
  }
  pos++;
}
// Last line without a trailing LF still gets its answer; a trailing LF
// (the graded form) starts no further line.
if (n > 0 && buf[n - 1] !== 10) endLine();

const text = out.join('');
if (outPath !== null) {
  mkdirSync('/output', { recursive: true });
  writeFileSync(outPath, text);
} else {
  process.stdout.write(text);
}
