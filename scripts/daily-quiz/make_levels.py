"""Adds harder "next level" questions to the Classes 1–10 and Navodaya banks.

    python scripts/daily-quiz/make_levels.py         # rewrites banks.json, banks-school.json, banks-navodaya.json, banks-cbse.json

The daily quiz (src/lib/dailyQuiz.ts choosePicks) never repeats a question a student answered correctly while
unseen questions remain, and it serves lower levels first. So each bank needs more, harder questions, appended
as levels after the existing ones:
  * maths banks get two generated levels (level 2 and level 3), built from rules so every answer is right by
    construction (fixed seeds: re-running gives the same questions);
  * the other banks get a written level 2 from levels_school.py.
Each bank records where every level starts in "levels" (upload.py stores it on quizBanks/{id}).

Banks are APPEND-ONLY once uploaded (papers store question indexes). This script refuses to change any row
that is already in a bank file; to add more later, add a new level at the end.
The Navodaya figure banks (NAV-MAT1, NAV-MAT2) get their level 2 in make_navodaya_figures.py.
"""
import json
import math
import os
import random
import re
from fractions import Fraction

from levels_school import LEVEL2

HERE = os.path.dirname(os.path.abspath(__file__))
PER_LEVEL = 40
EMOJI = ["🍎", "🐞", "⭐", "🎈", "🐟", "🌸", "🍌", "🚗", "🐥", "🍪", "⚽", "🦋"]


# ---------------- helpers ----------------
def ind(n):
    """Indian digit grouping: 1234567 -> 12,34,567."""
    s = str(abs(n))
    if len(s) > 3:
        head, tail = s[:-3], s[-3:]
        parts = []
        while len(head) > 2:
            parts.insert(0, head[-2:])
            head = head[:-2]
        if head:
            parts.insert(0, head)
        s = ",".join(parts + [tail])
    return ("−" if n < 0 else "") + s


def fr(x):
    x = Fraction(x)
    return str(x.numerator) if x.denominator == 1 else f"{x.numerator}/{x.denominator}"


def dec(x):
    whole, _, frac = f"{x:.3f}".rstrip("0").rstrip(".").partition(".")
    return ind(int(whole)) + (f".{frac}" if frac else "")


def near(rng, ans, cands, lo=None):
    """Wrong numbers: the given likely-mistake values first, then values near the answer."""
    out = []
    spread = max(2, abs(ans) // 10) if isinstance(ans, int) else 1
    pool = list(cands) + [ans + d for d in rng.sample([d for d in range(-3 * spread, 3 * spread + 1) if d], min(12, 6 * spread))]
    for c in pool:
        if c != ans and c not in out and (lo is None or c >= lo):
            out.append(c)
    return out


def minus(s):
    """Typographic minus for negative numbers: (-4, 3) -> (−4, 3)."""
    return re.sub(r"(?<!\w)-(?=\d)", "−", s)


def ordinal(n):
    return f"{n}{'th' if 10 <= n % 100 <= 20 else {1: 'st', 2: 'nd', 3: 'rd'}.get(n % 10, 'th')}"


def show(v):
    return ind(v) if isinstance(v, int) else str(v)


def q(text, ans, wrongs, fmt=show):
    text = minus(text)
    a = minus(fmt(ans))
    opts = []
    for w in wrongs:
        s = minus(fmt(w))
        if s != a and s not in opts:
            opts.append(s)
        if len(opts) == 3:
            break
    return [text, a, *opts] if len(opts) == 3 else None  # skipped: generate() draws another


def sup(n):
    return str(n).translate(str.maketrans("0123456789", "⁰¹²³⁴⁵⁶⁷⁸⁹"))


def rupees(n):
    return f"₹{ind(n)}"


def roman(n):
    out = ""
    for v, s in [(1000, "M"), (900, "CM"), (500, "D"), (400, "CD"), (100, "C"), (90, "XC"), (50, "L"), (40, "XL"), (10, "X"), (9, "IX"), (5, "V"), (4, "IV"), (1, "I")]:
        while n >= v:
            out += s
            n -= v
    return out


ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()


def words(n):
    if n < 20:
        return ONES[n]
    t, o = divmod(n, 10)
    return TENS[t] + ("" if o == 0 else "-" + ONES[o])


# ---------------- Class 1 ----------------
def k1_l2(r):
    a, b = r.randint(4, 9), r.randint(3, 9)
    e = r.choice(EMOJI)
    n = r.randint(8, 12)
    s = r.randint(11, 45)
    m = r.randint(12, 18)
    sub = r.randint(3, 9)
    nums = r.sample(range(20, 60), 4)
    return [
        q(f"{a} + {b} = ?", a + b, near(r, a + b, [a + b + 1, a + b - 1, a + b + 10], 0)),
        q(f"{m} − {sub} = ?", m - sub, near(r, m - sub, [m + sub, m - sub + 1, m - sub - 1], 0)),
        q(f"How many {e}? {e * n}", n, near(r, n, [n - 1, n + 1, n + 2], 1)),
        q(f"Which number is missing? {s}, {s + 1}, __, {s + 3}", s + 2, [s + 4, s + 1, s + 12, s - 1]),
        q(f"Which number comes just before {s + 5}?", s + 4, [s + 6, s + 5, s + 3]),
        q(f"Which number comes just after {s + 9}?", s + 10, [s + 8, s + 9, s + 11]),
        q(f"Which is the biggest: {', '.join(map(str, nums[:3]))} or {nums[3]}?", max(nums), [x for x in nums if x != max(nums)]),
        q(f"Which is the smallest: {', '.join(map(str, nums[:3]))} or {nums[3]}?", min(nums), [x for x in nums if x != min(nums)]),
        q(f"Ravi has {a} {e}. He gets {b} more. How many does he have now?", a + b, near(r, a + b, [a + b - 1, a + b + 1, abs(a - b)], 0)),
    ]


def k1_l3(r):
    a, b = r.randint(2, 6) * 10 + r.randint(0, 4), r.randint(1, 3) * 10 + r.randint(0, 5)
    c, d = r.randint(5, 9) * 10 + r.randint(5, 9), r.randint(1, 4) * 10 + r.randint(0, 5)
    st, step = r.randint(2, 30), r.choice([2, 5, 10])
    n = r.randint(21, 89)
    tot, gone = r.randint(12, 19), r.randint(4, 9)
    evens = r.sample(range(10, 40, 2), 3)
    odd = r.choice(range(11, 40, 2))
    return [
        q(f"{a} + {b} = ?", a + b, near(r, a + b, [a + b + 10, a + b - 10, a + b + 1])),
        q(f"{c} − {d} = ?", c - d, near(r, c - d, [c - d + 10, c - d - 10, c + d])),
        q(f"What comes next? {st}, {st + step}, {st + 2 * step}, {st + 3 * step}, __", st + 4 * step, [st + 3 * step + 1, st + 5 * step, st + 4 * step + 1]),
        q(f"How many tens are there in {n}?", n // 10, [n % 10, n, n // 10 + 1]),
        q(f"What is 10 more than {n}?", n + 10, [n + 1, n - 10, n + 100]),
        q(f"There are {tot} birds 🐦 on a tree. {gone} fly away. How many are left?", tot - gone, near(r, tot - gone, [tot + gone, tot - gone + 1, tot - gone - 1], 0)),
        q(f"Which number is odd: {evens[0]}, {odd}, {evens[1]} or {evens[2]}?", odd, evens),
        q(f"Which number is {words(n)}?", n, [int(str(n)[::-1]) if n % 10 else n + 1, n + 10, n - 1]),
    ]


# ---------------- Class 2 ----------------
def k2_l2(r):
    a, b = r.randint(15, 59), r.randint(15, 39)
    while (a % 10) + (b % 10) < 10:
        b = r.randint(15, 39)
    c = r.randint(5, 9) * 10 + r.randint(0, 4)
    d = r.randint(1, 4) * 10 + r.randint(5, 9)
    t, k = r.choice([2, 3, 4, 5, 10]), r.randint(3, 10)
    m1, m2, m3 = r.choice([10, 20, 50]), r.choice([5, 10]), r.choice([1, 2, 5])
    h = r.randint(1, 10)
    n = r.randint(21, 99)
    return [
        q(f"{a} + {b} = ?", a + b, near(r, a + b, [a + b - 10, a + b + 1, a + b + 10])),
        q(f"{c} − {d} = ?", c - d, near(r, c - d, [c - d + 10, c - d - 10, abs((c % 10) - (d % 10)) + (c // 10 - d // 10) * 10], 1)),
        q(f"{t} × {k} = ?", t * k, near(r, t * k, [t + k, t * (k + 1), t * (k - 1)], 1)),
        q(f"₹{m1} + ₹{m2} + ₹{m3} = ?", m1 + m2 + m3, near(r, m1 + m2 + m3, [m1 + m2, m1 + m3, m1 + m2 + m3 + 5], 1), rupees),
        q(f"What time is it 2 hours after {h} o'clock? 🕐", f"{(h + 1) % 12 + 1} o'clock", [f"{h % 12 + 1} o'clock", f"{(h + 2) % 12 + 1} o'clock", f"{(h + 9) % 12 + 1} o'clock"]),
        q(f"Which number is '{words(n)}'?", n, [int(str(n)[::-1]) if n % 10 else n + 1, n + 10, n - 1]),
        q(f"How many tens and ones are there in {n}?", f"{n // 10} tens {n % 10} ones", [f"{n % 10} tens {n // 10} ones", f"{n // 10} tens {n % 10 + 1} ones", f"{n} tens 0 ones"]),
        q(f"A bag has {a} marbles. Raju puts in {b} more. How many marbles are in the bag?", a + b, near(r, a + b, [a + b - 10, a - b, a + b + 10])),
    ]


def k2_l3(r):
    a, b = r.randint(120, 480), r.randint(110, 450)
    c, d = r.randint(500, 900), r.randint(120, 380)
    x, y = r.randint(6, 10), r.randint(6, 10)
    kids = r.choice([2, 3, 4, 5])
    each = r.randint(3, 9)
    box, nb = r.randint(4, 9), r.randint(3, 8)
    h = r.randint(1, 9) * 100 - 1
    while str(a).count(str(a)[0]) > 1:
        a += 1
    digits = r.sample(range(1, 10), 3)
    hi = int("".join(map(str, sorted(digits, reverse=True))))
    lo = int("".join(map(str, sorted(digits))))
    mids = sorted({int("".join(map(str, p))) for p in [(digits[0], digits[1], digits[2]), (digits[1], digits[0], digits[2]), (digits[2], digits[1], digits[0]), (digits[0], digits[2], digits[1])]} - {hi})
    return [
        q(f"{a} + {b} = ?", a + b, near(r, a + b, [a + b - 10, a + b + 100, a + b - 100])),
        q(f"{c} − {d} = ?", c - d, near(r, c - d, [c - d + 10, c - d - 100, c - d + 100])),
        q(f"{x} × {y} = ?", x * y, near(r, x * y, [x + y, x * (y + 1), x * (y - 1)], 1)),
        q(f"{kids * each} sweets 🍬 are shared equally among {kids} children. How many does each child get?", each, near(r, each, [each + 1, kids * each - kids, each - 1], 1)),
        q(f"A box has {box} pencils ✏️. How many pencils are there in {nb} boxes?", box * nb, near(r, box * nb, [box + nb, box * (nb + 1), box * (nb - 1)], 1)),
        q(f"Which number comes just after {ind(h)}?", h + 1, [h + 10, h - 1, h + 2]),
        q(f"What is the largest number you can make with the digits {digits[0]}, {digits[1]} and {digits[2]} (each used once)?", hi, [lo, *mids]),
        q(f"What is the place value of {str(a)[0]} in {a}?", int(str(a)[0]) * 100, [int(str(a)[0]), int(str(a)[0]) * 10, int(str(a)[0]) * 1000], ind),
    ]


# ---------------- Class 3 ----------------
def k3_l2(r):
    a, b = r.randint(12, 49), r.randint(3, 9)
    dv = r.randint(3, 9)
    qt = r.randint(11, 25)
    n, m = r.randint(23, 89), r.choice([3, 4, 5, 6, 7])
    fd = r.choice([2, 3, 4, 5])
    fw = fd * r.randint(4, 12)
    L, W = r.randint(6, 20), r.randint(3, 12)
    x, y = r.randint(250, 589), r.randint(160, 399)
    hrs, wk = r.randint(2, 9), r.randint(2, 9)
    return [
        q(f"What is {a} × {b}?", a * b, near(r, a * b, [a * b - b, a * b + 10, a + b * 10], 1)),
        q(f"What is {dv * qt} ÷ {dv}?", qt, near(r, qt, [qt + 1, qt - 1, qt + 10], 1)),
        q(f"What is the remainder when {n} is divided by {m}?", n % m, [x for x in range(m + 1) if x != n % m][:2] + [n // m]),
        q(f"What is 1/{fd} of {fw}?", fw // fd, near(r, fw // fd, [fw * fd, fw - fd, fw // fd + fd], 1)),
        q(f"A rectangle is {L} cm long and {W} cm wide. What is its perimeter?", f"{2 * (L + W)} cm", [f"{L + W} cm", f"{L * W} cm", f"{2 * L + W} cm"]),
        q(f"What is {x} + {y}?", x + y, near(r, x + y, [x + y - 10, x + y - 100, x + y + 10])),
        q(f"How many minutes are there in {hrs} hours?", hrs * 60, [hrs * 100, hrs * 30, hrs * 60 + 60]),
        q(f"How many days are there in {wk} weeks?", wk * 7, [wk * 5, wk * 7 + 7, wk + 7]),
    ]


def k3_l3(r):
    a, b = r.randint(112, 489), r.randint(3, 8)
    n = r.randint(1000, 9999)
    pos = r.randrange(4)
    digit = int(str(n)[pos])
    while digit == 0 or str(n).count(str(digit)) > 1:
        n = r.randint(1000, 9999)
        digit = int(str(n)[pos])
    pv = digit * 10 ** (3 - pos)
    x, y = r.randint(2000, 6999), r.randint(1000, 2999)
    p1, p2 = r.randint(35, 95), r.randint(12, 60)
    note = r.choice([200, 500])
    kg = r.randint(2, 9)
    m, cm = r.randint(2, 9), r.randint(5, 95)
    L, W = r.randint(5, 15), r.randint(3, 9)
    return [
        q(f"What is {a} × {b}?", a * b, near(r, a * b, [a * b - b * 10, a * b + 100, a * (b - 1)], 1), ind),
        q(f"What is the place value of {digit} in {ind(n)}?", pv, sorted({digit * 10 ** k for k in range(4)} - {pv}), ind),
        q(f"What is {ind(x)} − {ind(y)}?", x - y, near(r, x - y, [x - y + 1000, x - y - 100, x - y + 10]), ind),
        q(f"A book costs ₹{p1} and a pen costs ₹{p2}. How much do both cost?", p1 + p2, near(r, p1 + p2, [p1 + p2 - 10, p1 - p2, p1 + p2 + 10], 1), rupees),
        q(f"Meena buys a toy for ₹{p1 + p2} and pays with a ₹{note} note. How much change does she get?", note - p1 - p2, near(r, note - p1 - p2, [note - p1 - p2 + 10, p1 + p2, note - p1 - p2 - 10], 1), rupees),
        q(f"How many grams are there in {kg} kg?", f"{ind(kg * 1000)} g", [f"{kg * 100} g", f"{ind(kg * 10000)} g", f"{kg * 10} g"]),
        q(f"{m} m {cm} cm = ? cm", f"{m * 100 + cm} cm", [f"{m * 10 + cm} cm", f"{ind(m * 1000 + cm)} cm", f"{m + cm} cm"]),
        q(f"A rectangle is {L} cm long and {W} cm wide. What is its area?", f"{L * W} sq cm", [f"{2 * (L + W)} sq cm", f"{L + W} sq cm", f"{L * W + L} sq cm"]),
        q(f"What is {roman(n % 39 + 11)} in numbers?", n % 39 + 11, near(r, n % 39 + 11, [n % 39 + 21, n % 39 + 9, n % 39 + 12], 1)),
    ]


# ---------------- Classes 4–5 ----------------
def a_l2(r):
    a, b = r.randint(112, 789), r.randint(12, 48)
    d1 = r.randint(3, 9)
    q1 = r.randint(204, 1450)
    d2, q2 = r.randint(12, 35), r.randint(12, 45)
    den = r.choice([5, 7, 8, 9, 11, 12])
    n1, n2 = r.sample(range(1, den), 2)
    while n1 + n2 >= den:
        n1, n2 = r.sample(range(1, den), 2)
    x, y = round(r.uniform(1, 20), 2), round(r.uniform(1, 10), 1)
    s1, s2 = r.choice([(4, 6), (6, 8), (6, 9), (8, 12), (10, 15), (12, 18), (9, 12), (15, 20)])
    side = r.randint(5, 25)
    km = r.randint(2, 9) + r.choice([0.5, 0.25, 0.75])
    return [
        q(f"What is {a} × {b}?", a * b, near(r, a * b, [a * b - a, a * b + a, a * (b - 10)], 1), ind),
        q(f"What is {ind(d1 * q1)} ÷ {d1}?", q1, near(r, q1, [q1 + 10, q1 - 10, q1 * 10], 1), ind),
        q(f"What is {ind(d2 * q2)} ÷ {d2}?", q2, near(r, q2, [q2 + 1, q2 - 1, q2 + 10], 1)),
        q(f"What is {n1}/{den} + {n2}/{den}?", fr(Fraction(n1 + n2, den)), [fr(Fraction(n1 + n2, 2 * den)), fr(Fraction(abs(n1 - n2) or 1, den)) if n1 != n2 else "0", f"{n1 + n2}/{den * den}", fr(Fraction(n1 * n2, den))]),
        q(f"What is {dec(x)} + {dec(y)}?", dec(x + y), [dec(x + y + 1), dec(x + y - 0.1), dec(x + y + 0.1), dec(x * 10 + y)]),
        q(f"What is the LCM of {s1} and {s2}?", s1 * s2 // math.gcd(s1, s2), [s1 * s2, math.gcd(s1, s2), s1 * s2 // math.gcd(s1, s2) * 2, s1 * s2 // math.gcd(s1, s2) + s1]),
        q(f"What is the HCF of {s1} and {s2}?", math.gcd(s1, s2), [s1 * s2 // math.gcd(s1, s2), 1, math.gcd(s1, s2) * 2, s2 - s1]),
        q(f"The perimeter of a square is {4 * side} cm. What is its area?", f"{side * side} sq cm", [f"{4 * side} sq cm", f"{side * 2} sq cm", f"{ind(16 * side * side)} sq cm", f"{side * side + side} sq cm"]),
        q(f"{dec(km)} km = ? m", f"{ind(int(km * 1000))} m", [f"{ind(int(km * 100))} m", f"{ind(int(km * 10000))} m", f"{ind(int(km * 1000) + 500)} m"]),
    ]


def a_l3(r):
    pct, base = r.choice([5, 10, 15, 20, 25, 30, 40, 50, 75]), r.randint(4, 40) * 20
    d1, d2 = r.sample([2, 3, 4, 5, 6, 8], 2)
    nums = [r.randint(10, 60) for _ in range(4)]
    nums.append(r.randint(10, 60))
    while sum(nums) % 5:
        nums[-1] += 1
    cp = r.randint(8, 60) * 10
    gain = r.randint(-cp // 20, cp // 10) * 5 or 25
    mins = r.randint(3, 45)
    cnt, price = r.randint(3, 9), r.randint(6, 25)
    more = cnt + r.randint(2, 7)
    x = r.choice([1.5, 2.5, 3.5, 0.25, 0.75, 1.25, 4.5, 2.4, 3.6])
    k = r.randint(2, 12)
    return [
        q(f"What is {pct}% of {base}?", base * pct // 100 if base * pct % 100 == 0 else dec(base * pct / 100), [base * pct // 10 if base * pct % 10 == 0 else base, base - base * pct // 100, base * pct // 100 + 10]),
        q(f"What is 1/{d1} + 1/{d2}?", fr(Fraction(1, d1) + Fraction(1, d2)), [f"2/{d1 + d2}", fr(Fraction(1, d1 * d2)), fr(Fraction(2, d1 * d2)), f"1/{d1 + d2}"]),
        q(f"What is the average of {', '.join(map(str, nums[:-1]))} and {nums[-1]}?", sum(nums) // 5, near(r, sum(nums) // 5, [sum(nums), sum(nums) // 4, sum(nums) // 5 + 5], 1)),
        q(f"A shopkeeper buys an item for ₹{cp} and sells it for ₹{cp + gain}. What is his {'profit' if gain > 0 else 'loss'}?", abs(gain), near(r, abs(gain), [cp + gain, abs(gain) + 10, cp], 1), rupees),
        q(f"How many seconds are there in {mins} minutes?", ind(mins * 60), [ind(mins * 100), ind(mins * 60 + 60), ind(mins * 6)]),
        q(f"If {cnt} pens cost ₹{cnt * price}, how much will {more} pens cost?", more * price, near(r, more * price, [more * price + price, cnt * price + more, more * price - price], 1), rupees),
        q(f"What is {dec(x)} × {k}?", dec(x * k), [dec(x * k * 10), dec(x * k + 1), dec(x + k), dec(x * k / 10)]),
    ]


# ---------------- Classes 6–8 ----------------
def b_l2(r):
    a, x, b = r.randint(2, 9), r.randint(2, 15), r.randint(1, 30)
    pct, base = r.choice([4, 6, 8, 12, 15, 35, 45, 60]), r.randint(2, 30) * 20
    P, R, T = r.randint(2, 40) * 500, r.choice([4, 5, 6, 8, 10, 12]), r.randint(2, 5)
    i, j, k = r.randint(3, 12), r.randint(2, 9), r.randint(5, 30)
    base_e, p1, p2 = r.choice([2, 3, 5]), r.randint(2, 4), r.randint(1, 3)
    sq = r.randint(15, 35)
    ang = r.randint(25, 85)
    t1, t2 = r.sample(range(1, 8), 2)
    while math.gcd(t1, t2) > 1:
        t1, t2 = r.sample(range(1, 8), 2)
    unit = r.randint(5, 40)
    return [
        q(f"Solve: {a}x + {b} = {a * x + b}", f"x = {x}", [f"x = {x + 1}", f"x = {x - 1}", f"x = {a * x + 2 * b}", f"x = {a * x}"]),
        q(f"What is {pct}% of {base}?", dec(pct * base / 100), [dec(pct * base / 10), dec(pct * base / 100 + 2), dec(pct * base / 1000), dec(base - pct * base / 100)]),
        q(f"What is the simple interest on ₹{ind(P)} at {R}% per year for {T} years?", P * R * T // 100, [P * R // 100, P * R * T // 100 + P * R // 100, P * R * T // 10], rupees),
        q(f"What is (−{i}) × {j} + {k}?", -i * j + k, [i * j + k, -i * j - k, -(i + k) * j], ind),
        q(f"What is {base_e}{sup(p1)} × {base_e}{sup(p2)}?", ind(base_e ** (p1 + p2)), [ind(base_e ** (p1 * p2)), ind(base_e * (p1 + p2)), ind(base_e ** (p1 + p2 + 1))]),
        q(f"What is the square root of {sq * sq}?", sq, [sq + 1, sq - 1, sq * 2]),
        q(f"What is the supplement of {ang}°?", f"{180 - ang}°", [f"{90 - ang}°" if ang < 90 else f"{ang - 90}°", f"{360 - ang}°", f"{180 - ang + 10}°"]),
        q(f"₹{ind(unit * (t1 + t2) * 10)} is shared in the ratio {t1} : {t2}. What is the bigger share?", max(t1, t2) * unit * 10, [min(t1, t2) * unit * 10, unit * (t1 + t2) * 5, max(t1, t2) * unit * 10 + unit * 10], rupees),
    ]


def b_l3(r):
    R = r.choice([5, 10, 20])
    P = r.randint(1, 25) * 400 if R == 5 else r.randint(1, 20) * 500
    amt = P * (100 + R) ** 2 // 10000
    assert P * (100 + R) ** 2 % 10000 == 0
    n = r.choice([101, 102, 103, 104, 105, 98, 97, 96, 95, 999, 1001])
    rad, h = 7 * r.randint(1, 3), r.randint(2, 20)
    mp, dsc = r.randint(4, 40) * 50, r.choice([5, 10, 15, 20, 25])
    k, c = r.randint(2, 6), r.randint(1, 20)
    xv = k * r.randint(2, 10)
    sides = r.randint(5, 12)
    cp = r.randint(4, 50) * 20
    pp = r.choice([5, 10, 15, 20, 25, 30])
    a1, a2, hh = r.randint(4, 20), r.randint(4, 20), r.randint(2, 12) * 2
    return [
        q(f"What is the amount on ₹{ind(P)} at {R}% per year compound interest for 2 years?", amt, [P + P * R * 2 // 100, amt - P, amt + P * R // 100], rupees),
        q(f"Using an algebraic identity, find {n}².", ind(n * n), [ind(n * n + 2 * n), ind(n * n - 100), ind(n * 2)]),
        q(f"Find the volume of a cylinder of radius {rad} cm and height {h} cm. (π = 22/7)", f"{ind(22 * rad * rad * h // 7)} cubic cm", [f"{ind(2 * 22 * rad * h // 7)} cubic cm", f"{ind(22 * rad * h // 7)} cubic cm", f"{ind(22 * rad * rad * h // 7 * 2)} cubic cm"]),
        q(f"An item marked ₹{ind(mp)} is sold at a {dsc}% discount. What is the selling price?", mp * (100 - dsc) // 100 if mp * (100 - dsc) % 100 == 0 else dec(mp * (100 - dsc) / 100), [mp * dsc // 100 if mp * dsc % 100 == 0 else dec(mp * dsc / 100), mp - dsc, mp + mp * dsc // 100], lambda v: f"₹{v}" if isinstance(v, str) else rupees(v)),
        q(f"Solve: x/{k} + {c} = {xv // k + c}", f"x = {xv}", [f"x = {xv // k}", f"x = {xv + k}", f"x = {(xv // k + c) * k}"]),
        q(f"What is the sum of the interior angles of a polygon with {sides} sides?", f"{ind((sides - 2) * 180)}°", [f"{ind(sides * 180)}°", f"{ind((sides - 1) * 180)}°", f"{ind((sides - 2) * 90)}°"]),
        q(f"An article bought for ₹{ind(cp)} is sold for ₹{ind(cp + cp * pp // 100)}. What is the profit percentage?", f"{pp}%", [f"{pp + 5}%", f"{pp * 2}%", f"{cp * pp // 100}%" if cp * pp // 100 != pp else f"{pp - 5}%"]),
        q(f"The parallel sides of a trapezium are {a1} cm and {a2} cm, and the distance between them is {hh} cm. What is its area?", f"{(a1 + a2) * hh // 2} sq cm", [f"{(a1 + a2) * hh} sq cm", f"{a1 * a2} sq cm", f"{(a1 + a2) * hh // 2 + hh} sq cm"]),
    ]


# ---------------- Classes 9–10 ----------------
TRIG = {
    "sin": {0: "0", 30: Fraction(1, 2), 45: "1/√2", 60: "√3/2", 90: "1"},
    "cos": {0: "1", 30: "√3/2", 45: "1/√2", 60: Fraction(1, 2), 90: "0"},
    "tan": {0: "0", 30: "1/√3", 45: "1", 60: "√3"},
}
TRIPLES = [(3, 4, 5), (5, 12, 13), (8, 15, 17), (7, 24, 25), (20, 21, 29), (9, 40, 41)]


def c_l2(r):
    p, s = r.sample([x for x in range(-9, 10) if x], 2)
    a, d, n = r.randint(-5, 15), r.choice([x for x in range(-6, 9) if x]), r.randint(8, 30)
    a2, d2, n2 = r.randint(1, 12), r.randint(2, 7), r.choice([10, 12, 15, 20, 25])
    t = r.choice(TRIPLES)
    k = r.randint(1, 3)
    x0, y0 = r.randint(-6, 6), r.randint(-6, 6)
    xa, ya, xb, yb = r.randint(-8, 8) * 2, r.randint(-8, 8) * 2, r.randint(-8, 8) * 2, r.randint(-8, 8) * 2
    fn, ang = r.choice(list(TRIG)), None
    ang = r.choice(list(TRIG[fn]))
    red, blue = r.randint(2, 9), r.randint(2, 9)
    l, b, h = r.randint(3, 15), r.randint(3, 15), r.randint(2, 10)

    def poly(p, s):
        bb, cc = -(p + s), p * s
        return f"x² {'−' if bb < 0 else '+'} {abs(bb)}x {'−' if cc < 0 else '+'} {abs(cc)}".replace(" + 0x", "").replace(" − 0x", "")

    tv = TRIG[fn][ang]
    others = [v for f in TRIG.values() for v in f.values()]
    return [
        q(f"What are the roots of {poly(p, s)} = 0?", f"{min(p, s)} and {max(p, s)}", [f"{-max(p, s)} and {-min(p, s)}", f"{min(p, s) - 1} and {max(p, s) + 1}", f"{p * s} and 1", f"{-min(p, s)} and {max(p, s)}"]),
        q(f"What is the {ordinal(n)} term of the AP {a}, {a + d}, {a + 2 * d}, …?", a + (n - 1) * d, [a + n * d, a + (n - 2) * d, (n - 1) * d], ind),
        q(f"What is the sum of the first {n2} terms of the AP {a2}, {a2 + d2}, {a2 + 2 * d2}, …?", n2 * (2 * a2 + (n2 - 1) * d2) // 2, [n2 * (a2 + (n2 - 1) * d2), n2 * (2 * a2 + n2 * d2) // 2, (n2 * (2 * a2 + (n2 - 1) * d2) // 2) - a2], ind),
        q(f"What is the distance between ({x0}, {y0}) and ({x0 + t[0] * k}, {y0 + t[1] * k})?", t[2] * k, [t[0] * k + t[1] * k, t[2] * k * t[2] * k, t[2] * k + 1]),
        q(f"What is the midpoint of ({xa}, {ya}) and ({xb}, {yb})?", f"({(xa + xb) // 2}, {(ya + yb) // 2})", [f"({xa + xb}, {ya + yb})", f"({(xb - xa) // 2}, {(yb - ya) // 2})", f"({(ya + yb) // 2}, {(xa + xb) // 2})", f"({(xa + xb) // 2 + 1}, {(ya + yb) // 2})"]),
        q(f"What is the value of {fn} {ang}°?", fr(tv) if isinstance(tv, Fraction) else tv, [fr(o) if isinstance(o, Fraction) else o for o in r.sample(others, len(others))] + ["2"]),
        q(f"A bag has {red} red and {blue} blue balls. One ball is taken out at random. What is the probability that it is red?", fr(Fraction(red, red + blue)), [fr(Fraction(blue, red + blue)), f"{red}/{blue}", fr(Fraction(1, red + blue)), f"1/{red}"]),
        q(f"What is the total surface area of a cuboid {l} cm × {b} cm × {h} cm?", f"{2 * (l * b + b * h + h * l)} sq cm", [f"{l * b * h} sq cm", f"{l * b + b * h + h * l} sq cm", f"{2 * (l + b) * h} sq cm"]),
    ]


def c_l3(r):
    a = r.randint(1, 5)
    kind = r.randrange(3)
    if kind == 0:
        b = r.choice([x for x in range(-12, 13) if x])
        c = r.randint(-10, (b * b) // (4 * a))
        while b * b - 4 * a * c == 0:
            c -= 1
    elif kind == 1:
        m = r.choice([x for x in range(-6, 7) if x])
        b, c = 2 * a * m, a * m * m
    else:
        b = r.randint(-6, 6)
        c = (b * b) // (4 * a) + r.randint(1, 9)
    disc = b * b - 4 * a * c
    nature = "Two distinct real roots" if disc > 0 else "Two equal real roots" if disc == 0 else "No real roots"
    eq = f"{'' if a == 1 else a}x² {'−' if b < 0 else '+'} {abs(b)}x {'−' if c < 0 else '+'} {abs(c)} = 0"
    g = r.choice([6, 7, 8, 9, 11, 12, 13, 14, 15, 17, 18, 21, 23])
    m1, m2 = r.sample([x for x in range(5, 40) if math.gcd(x, 1) == 1], 2)
    while math.gcd(m1, m2) != 1:
        m1, m2 = r.sample(range(5, 40), 2)
    rr = 7 * r.randint(1, 3)
    hh = 3 * r.randint(2, 8)
    sr = 21 * r.randint(1, 2)
    data = [r.randint(5, 40) for _ in range(5)]
    data.append(r.randint(5, 40))
    while sum(data) % 6:
        data[-1] += 1
    sx = r.randint(5, 30)
    dy = r.randint(1, sx - 1)
    xs, ys = (sx + dy), (sx - dy)
    t = r.choice(TRIPLES)
    want = r.choice(["cos", "tan"])
    ans_t = fr(Fraction(t[1], t[2])) if want == "cos" else fr(Fraction(t[0], t[1]))
    shadow = r.randint(2, 30) * 5
    ap_a, ap_d = r.randint(2, 20), r.randint(2, 9)
    ap_n = r.randint(10, 40)
    return [
        q(f"What is the nature of the roots of {eq}?", nature, ["Two distinct real roots", "Two equal real roots", "No real roots", "Infinitely many roots"]),
        q(f"What is the HCF of {g * m1} and {g * m2}?", g, [g * m1 * m2, m1, g * 2, 1, m2]),
        q(f"What is the volume of a cone of radius {rr} cm and height {hh} cm? (π = 22/7)", f"{ind(22 * rr * rr * hh // 21)} cubic cm", [f"{ind(22 * rr * rr * hh // 7)} cubic cm", f"{ind(22 * rr * hh // 21)} cubic cm", f"{ind(22 * rr * rr * hh // 21 * 2)} cubic cm"]),
        q(f"What is the volume of a sphere of radius {sr} cm? (π = 22/7)", f"{ind(4 * 22 * sr ** 3 // 21)} cubic cm", [f"{ind(22 * sr ** 3 // 7)} cubic cm", f"{ind(4 * 22 * sr * sr // 7)} cubic cm", f"{ind(2 * 22 * sr ** 3 // 21)} cubic cm"]),
        q(f"What is the mean of {', '.join(map(str, data[:-1]))} and {data[-1]}?", sum(data) // 6, near(r, sum(data) // 6, [sum(data) // 5, sorted(data)[2], sum(data) // 6 + 2], 1)),
        q(f"Solve: x + y = {xs + ys}, x − y = {xs - ys}", f"x = {xs}, y = {ys}", [f"x = {ys}, y = {xs}", f"x = {xs + 1}, y = {ys - 1}", f"x = {xs + ys}, y = {xs - ys}"]),
        q(f"If sin A = {t[0]}/{t[2]} (A is acute), what is {want} A?", ans_t, [fr(Fraction(t[0], t[1])) if want == "cos" else fr(Fraction(t[1], t[2])), fr(Fraction(t[2], t[1])), fr(Fraction(t[1], t[0])), fr(Fraction(t[2], t[0]))]),
        q(f"A tower casts a shadow {shadow} m long when the Sun's elevation is 60°. How tall is the tower?", f"{shadow}√3 m", [f"{shadow} m", f"{shadow}/√3 m", f"{shadow * 2} m"]),
        q(f"Which term of the AP {ap_a}, {ap_a + ap_d}, {ap_a + 2 * ap_d}, … is {ap_a + (ap_n - 1) * ap_d}?", ordinal(ap_n), [ordinal(ap_n - 1), ordinal(ap_n + 1), ordinal((ap_a + (ap_n - 1) * ap_d) // ap_d), ordinal(ap_n + 2)]),
    ]


# ---------------- Navodaya arithmetic (Class 5 level) ----------------
def nav_l2(r):
    base = a_l2(r)
    topics = ["Operations", "Operations", "Operations", "Fractions", "Decimals", "LCM and HCF", "LCM and HCF", "Area and Perimeter", "Measurement"]
    out = [[f"{t}: {row[0]}", *row[1:]] if row else None for t, row in zip(topics, base)]
    big = r.randint(10000, 99999)
    pos = r.randrange(5)
    while str(big)[pos] == "0" or str(big).count(str(big)[pos]) > 1:
        big = r.randint(10000, 99999)
    d = int(str(big)[pos])
    pv = d * 10 ** (4 - pos)
    n = r.randint(40, 399)
    a, b, c = r.randint(20, 60), r.randint(2, 9) * 6, r.randint(2, 5)
    out += [
        q(f"Number System: what is the place value of {d} in {ind(big)}?", pv, sorted({d * 10 ** k for k in range(6)} - {pv})[:3], ind),
        q(f"Number System: what is {roman(n)} in numbers?", n, near(r, n, [n + 10, n - 10, n + 50 if n < 350 else n - 50], 1)),
        q(f"Simplification: {a} − {b} ÷ 6 × {c} = ?", a - b // 6 * c, [a - b // 6 - c, (a - b // 6) * c, a - b // 6 * c + c, a - b // 6 * c - 1]),
    ]
    return out


def nav_l3(r):
    base = a_l3(r)
    topics = ["Percentage", "Fractions", "Average", "Profit and Loss", "Measurement", "Unitary Method", "Decimals"]
    out = [[f"{t}: {row[0]}", *row[1:]] if row else None for t, row in zip(topics, base)]
    P, R, T = r.randint(2, 20) * 500, r.choice([5, 8, 10, 12]), r.randint(2, 4)
    speed, hrs = r.randint(4, 15) * 5, r.randint(2, 6)
    t1, t2, unit = *r.sample(range(1, 7), 2), r.randint(5, 30)
    while math.gcd(t1, t2) > 1:
        t1, t2 = r.sample(range(1, 7), 2)
    avg, cnt = r.randint(20, 60), r.randint(4, 6)
    known = [avg + r.randint(-8, 8) for _ in range(cnt - 1)]
    missing = avg * cnt - sum(known)
    digits = r.sample(range(0, 10), 4)
    small_digits = sorted(digits)
    if small_digits[0] == 0:
        small_digits[0], small_digits[1] = small_digits[1], small_digits[0]
    smallest = int("".join(map(str, small_digits)))
    largest = int("".join(map(str, sorted(digits, reverse=True))))
    out += [
        q(f"Simple Interest: what is the simple interest on ₹{ind(P)} at {R}% per year for {T} years?", P * R * T // 100, [P * R // 100, P + P * R * T // 100, P * R * T // 10], rupees),
        q(f"Time and Distance: a bus goes at {speed} km per hour. How far does it go in {hrs} hours?", f"{speed * hrs} km", [f"{speed + hrs} km", f"{speed * (hrs + 1)} km", f"{speed * hrs // 2} km"]),
        q(f"Ratio: ₹{ind(unit * (t1 + t2) * 10)} is shared by A and B in the ratio {t1} : {t2}. How much does A get?", t1 * unit * 10, [t2 * unit * 10, unit * (t1 + t2) * 5, t1 * unit * 10 + unit * 10], rupees),
        q(f"Average: the average of {cnt} numbers is {avg}. {cnt - 1} of them are {', '.join(map(str, known))}. What is the last number?", missing, near(r, missing, [avg, missing + cnt, missing - cnt])),
        q(f"Number System: what is the smallest 4-digit number made with the digits {', '.join(map(str, digits))} (each used once)?", ind(smallest), [ind(int("".join(map(str, sorted(digits))))) if sorted(digits)[0] == 0 else ind(smallest + 9), ind(largest), ind(int(str(smallest)[0] + str(smallest)[2] + str(smallest)[1] + str(smallest)[3]))]),
    ]
    return out


GENERATED = {
    "K1-A": [k1_l2, k1_l3],
    "K2-A": [k2_l2, k2_l3],
    "K3-A": [k3_l2, k3_l3],
    "A-E": [a_l2, a_l3],
    "B-E": [b_l2, b_l3],
    "C-E": [c_l2, c_l3],
    "NAV-ARI2": [nav_l2, nav_l3],
}


def generate(bank_id, level, fn, taken):
    """PER_LEVEL questions from one level's templates, cycling through them so every kind appears."""
    r = random.Random(f"{bank_id}:L{level}")
    slots = []
    tries = 0
    while len(slots) < PER_LEVEL:
        tries += 1
        assert tries < 2000, f"{bank_id} L{level}: not enough distinct questions"
        rows = fn(r)
        for row in rows:
            if len(slots) >= PER_LEVEL:
                break
            if row is None or row[0] in taken:
                continue
            taken.add(row[0])
            slots.append(row)
    return slots


# ---------------- files ----------------
def fmt_lines(banks):
    """The layout of banks.json / banks-school.json / banks-navodaya.json: one question per line."""
    out = ["["]
    for bi, b in enumerate(banks):
        out.append("  {")
        keys = list(b.keys())
        for ki, k in enumerate(keys):
            comma = "," if ki < len(keys) - 1 else ""
            if k == "questions":
                out.append('    "questions": [')
                rows = b[k]
                for ri, row in enumerate(rows):
                    out.append("      " + json.dumps(row, ensure_ascii=False) + ("," if ri < len(rows) - 1 else ""))
                out.append("    ]" + comma)
            else:
                out.append(f"    {json.dumps(k)}: {json.dumps(b[k], ensure_ascii=False)}{comma}")
        out.append("  }" + ("," if bi < len(banks) - 1 else ""))
    out.append("]")
    return "\n".join(out) + "\n"


FILES = {
    "banks.json": fmt_lines,
    "banks-school.json": fmt_lines,
    "banks-navodaya.json": fmt_lines,
    "banks-cbse.json": lambda banks: json.dumps(banks, ensure_ascii=False, indent=1),
}


def check_row(bank_id, row):
    assert isinstance(row, list) and len(row) == 5 and all(isinstance(x, str) and x.strip() == x and x for x in row), (bank_id, row)
    assert len(set(row[1:])) == 4, (bank_id, "options not distinct", row)


def main():
    for name, write in FILES.items():
        path = os.path.join(HERE, name)
        raw = open(path, encoding="utf-8").read()
        banks = json.loads(raw)
        changed = False
        for bank in banks:
            bid = bank["id"]
            if bid not in GENERATED and bid not in LEVEL2:
                continue
            current = bank["questions"]
            base = current[: bank["levels"][1]] if bank.get("levels") and len(bank["levels"]) > 1 else current
            taken = {row[0] if isinstance(row, list) else row["q"] for row in base}
            new_levels = []
            if bid in GENERATED:
                for lv, fn in enumerate(GENERATED[bid], start=2):
                    new_levels.append(generate(bid, lv, fn, taken))
            else:
                rows = LEVEL2[bid]
                for row in rows:
                    assert row[0] not in taken, (bid, "duplicate question", row[0])
                    taken.add(row[0])
                new_levels.append(rows)
            questions, levels = list(base), [0]
            for rows in new_levels:
                for row in rows:
                    check_row(bid, row)
                levels.append(len(questions))
                questions += rows
            assert questions[: len(current)] == current, f"{bid}: would change questions already in {name} (banks are append-only)"
            if questions != current or bank.get("levels") != levels:
                changed = True
            bank["questions"], bank["levels"] = questions, levels
            print(f"{name:22} {bid:9} {len(base):3} -> {len(questions):3}  levels {levels}")
        if changed:
            out = write(banks)
            open(path, "w", encoding="utf-8", newline="\n").write(out)


if __name__ == "__main__":
    main()
