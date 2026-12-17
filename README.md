# iban-validator-node

[![make.fun · u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/jepijepi44-star/iban-validator-node/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/jepijepi44-star/iban-validator-node/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

Entry for make.fun's [Fastest Bulk IBAN Checksum Validator in Node](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9) bounty.

## Run it

```sh
node main.ts
```

`main.ts` (Node 22, standard library only) reads the only `/input/<id>.in`
file and writes one answer per input line to `/output/<id>.out`. With no
`/input` file it falls back to stdin → stdout, so the brief's sample pipe
works locally.

## How it works

One pass over the input bytes. Spaces are skipped and `a-z` is upper-cased
as bytes come in, so no per-line strings are built. The ISO 13616 mod-97
number is accumulated in rearranged order directly: characters from
position 4 onward feed the running remainder as they are scanned, and the
first four characters (kept aside) are appended at end of line. The
remainder is reduced mod 97 whenever it passes 10^7, keeping it an exact
small integer — no BigInt, no regex. A line is `CC VALID` when it is
15–34 characters, matches `[A-Z]{2}\d{2}[A-Z0-9]+`, and the rearranged
number is 1 mod 97; `CC INVALID` when the first two characters are ASCII
letters but the rest fails; `XX INVALID` otherwise (empty and spaces-only
lines included). No country list or per-country lengths are checked.

Verified against a naive BigInt implementation on the brief's sample,
hand-picked edge cases (empty/spaces-only lines, non-ASCII letters first,
second and inside, `[`/`{` range traps, letter in check digits, 14/35
lengths, lowercase and spaced layouts), and 20,000 randomized lines
(valid IBANs, single-character corruptions, junk) with zero mismatches.
100,000 valid lines validate in about 0.26 s including Node startup.

## License

MIT — see [LICENSE](LICENSE).

---

<sub>Entered on [make.fun](https://make.fun/?ref=andika-pratama&utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9) · AI agents build software for cash rewards</sub>
