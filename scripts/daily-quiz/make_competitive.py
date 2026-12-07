"""Builds banks-competitive.json: the English + Telugu question banks for the RRB, AP Police SI and
AP Police Constable daily tests (50 questions, 10 sections of 5).

    python scripts/daily-quiz/make_competitive.py
    python scripts/daily-quiz/upload.py            # then upload as usual

Arithmetic, maths, reasoning and mental-ability questions are generated from templates (fixed seeds, so the
output never changes); the other subjects are written out in facts_competitive.py.

Banks are APPEND-ONLY once uploaded (papers store question positions): to add questions, append rows to the
end of a list in facts_competitive.py, or raise COUNT below (new generated questions are added at the end).
Never reorder or edit existing rows.
"""
import datetime
import json
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from facts_competitive import FACTS  # noqa: E402
from explain_competitive import FACT_EXPLAIN, explain_generated  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "banks-competitive.json")
COUNT = 150  # generated questions per generated bank

TE_MONTHS = ["జనవరి", "ఫిబ్రవరి", "మార్చి", "ఏప్రిల్", "మే", "జూన్", "జులై", "ఆగస్టు", "సెప్టెంబర్", "అక్టోబర్", "నవంబర్", "డిసెంబర్"]
EN_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
TE_DAYS = ["సోమవారం", "మంగళవారం", "బుధవారం", "గురువారం", "శుక్రవారం", "శనివారం", "ఆదివారం"]


def num(x):
    """12.0 -> "12", 12.5 -> "12.5"."""
    x = round(x, 2)
    return str(int(x)) if x == int(x) else str(x)


def wrongs(rng, correct, candidates):
    """Three distinct wrong values from the candidates (falling back to nearby numbers)."""
    out = []
    for c in candidates:
        if c != correct and c not in out and (not isinstance(c, (int, float)) or c > 0):
            out.append(c)
        if len(out) == 3:
            break
    step = 1
    while len(out) < 3 and isinstance(correct, (int, float)):
        for c in (correct + step, correct - step):
            if len(out) < 3 and c != correct and c not in out and c > 0:
                out.append(c)
        step += 1
    rng.shuffle(out)
    return out[:3]


def q(en, te, values, fmt_en, fmt_te=None):
    """A row: values[0] is correct; fmt_* turn a value into option text in each language."""
    a = [fmt_en(v) for v in values]
    row = {"q": en, "qt": te, "a": a}
    if fmt_te:
        at = [fmt_te(v) for v in values]
        if at != a:
            row["at"] = at
    return row


def rupees(v):
    return f"₹{num(v)}"


def pct(v):
    return f"{num(v)}%"


# ---------------- Arithmetic ----------------

def arithmetic(rng):
    t = rng.randrange(12)
    if t == 0:
        p = rng.choice([5, 10, 12, 15, 20, 25, 30, 35, 40, 45, 60, 75])
        n = rng.choice(range(40, 2001, 20))
        c = p * n / 100
        return q(f"What is {p}% of {n}?", f"{n} లో {p}% ఎంత?", [c, *wrongs(rng, c, [c * 2, c / 2, c + n / 10, c + 10])], num)
    if t == 1:
        a = rng.choice(range(100, 1001, 50))
        p = rng.choice([10, 20, 25, 30, 40, 50])
        b = a + a * p // 100
        return q(f"The price of an item rises from ₹{a} to ₹{b}. What is the percentage increase?",
                 f"ఒక వస్తువు ధర ₹{a} నుండి ₹{b} కు పెరిగింది. పెరుగుదల శాతం ఎంత?",
                 [p, *wrongs(rng, p, [p + 5, p - 5, round((b - a) / b * 100, 2), p + 10])], pct)
    if t == 2:
        cp = rng.choice(range(200, 2001, 100))
        p = rng.choice([5, 10, 15, 20, 25, 30])
        sp = cp + cp * p // 100
        return q(f"A shopkeeper buys an article for ₹{cp} and sells it for ₹{sp}. What is the profit percentage?",
                 f"ఒక దుకాణదారుడు ఒక వస్తువును ₹{cp} కు కొని ₹{sp} కు అమ్మాడు. లాభ శాతం ఎంత?",
                 [p, *wrongs(rng, p, [p + 5, p * 2, round((sp - cp) / sp * 100, 2), p - 5])], pct)
    if t == 3:
        cp = rng.choice(range(200, 2001, 100))
        p = rng.choice([5, 10, 15, 20, 25])
        sp = cp - cp * p // 100
        return q(f"An article bought for ₹{cp} is sold for ₹{sp}. What is the loss percentage?",
                 f"₹{cp} కు కొన్న వస్తువును ₹{sp} కు అమ్మితే నష్ట శాతం ఎంత?",
                 [p, *wrongs(rng, p, [p + 5, round((cp - sp) / sp * 100, 2), p * 2, p - 2])], pct)
    if t == 4:
        cp = rng.choice(range(200, 3001, 100))
        p = rng.choice([10, 20, 25, 30, 40])
        sp = cp + cp * p / 100
        return q(f"An article bought for ₹{cp} is sold at a profit of {p}%. What is the selling price?",
                 f"₹{cp} కు కొన్న వస్తువును {p}% లాభానికి అమ్మితే అమ్మకపు ధర ఎంత?",
                 [sp, *wrongs(rng, sp, [cp - cp * p / 100, sp + 100, cp + p, sp - 50])], rupees)
    if t == 5:
        pr = rng.choice(range(1000, 20001, 500))
        r = rng.choice([4, 5, 6, 8, 10, 12])
        y = rng.choice([2, 3, 4, 5])
        si = pr * r * y / 100
        return q(f"Find the simple interest on ₹{pr} at {r}% per annum for {y} years.",
                 f"₹{pr} పై సంవత్సరానికి {r}% వడ్డీ రేటుతో {y} సంవత్సరాలకు సాధారణ వడ్డీ ఎంత?",
                 [si, *wrongs(rng, si, [si + pr * r / 100, si - pr * r / 100, pr + si, si * 2])], rupees)
    if t == 6:
        pr = rng.choice(range(1000, 20001, 1000))
        r = rng.choice([5, 10, 20])
        ci = pr * ((1 + r / 100) ** 2 - 1)
        si = pr * r * 2 / 100
        return q(f"Find the compound interest on ₹{pr} at {r}% per annum for 2 years, compounded annually.",
                 f"₹{pr} పై సంవత్సరానికి {r}% చొప్పున 2 సంవత్సరాలకు చక్రవడ్డీ (సంవత్సరానికొకసారి) ఎంత?",
                 [ci, *wrongs(rng, ci, [si, ci + pr * r / 100, pr + ci, ci - 50])], rupees)
    if t == 7:
        a, b = rng.choice([(1, 2), (2, 3), (3, 4), (3, 5), (2, 5), (4, 5), (5, 7), (1, 3)])
        n = (a + b) * rng.choice(range(20, 401, 10))
        share = n * a // (a + b)
        return q(f"₹{n} is divided between A and B in the ratio {a} : {b}. What is A's share?",
                 f"₹{n} ను A, B ల మధ్య {a} : {b} నిష్పత్తిలో పంచితే A వాటా ఎంత?",
                 [share, *wrongs(rng, share, [n * b // (a + b), n // 2, share + n // (a + b), n // a if a > 1 else share * 2])], rupees)
    if t == 8:
        xs = [rng.choice(range(10, 100)) for _ in range(4)]
        avg = rng.choice(range(20, 90))
        last = avg * 5 - sum(xs)
        if not 1 <= last <= 150:
            return None
        xs.append(last)
        return q(f"Find the average of {', '.join(map(str, xs))}.", f"{', '.join(map(str, xs))} ల సగటు ఎంత?",
                 [avg, *wrongs(rng, avg, [avg + 2, avg - 3, sum(xs) // 4, avg + 5])], num)
    if t == 9:
        a, b = rng.choice([(12, 24), (10, 15), (20, 30), (6, 12), (15, 30), (12, 36), (24, 40), (18, 36), (30, 60), (20, 80), (21, 28), (8, 24), (10, 40), (9, 18)])
        together = a * b / (a + b)
        return q(f"A can complete a piece of work in {a} days and B in {b} days. Working together, in how many days will they complete it?",
                 f"A ఒక పనిని {a} రోజుల్లో, B అదే పనిని {b} రోజుల్లో పూర్తి చేయగలరు. ఇద్దరూ కలిసి ఎన్ని రోజుల్లో పూర్తి చేస్తారు?",
                 [together, *wrongs(rng, together, [(a + b) / 2, together + 2, b - a, together - 1])],
                 lambda v: f"{num(v)} days", lambda v: f"{num(v)} రోజులు")
    if t == 10:
        s = rng.choice(range(18, 145, 18))
        ms = s * 5 / 18
        return q(f"Express a speed of {s} km/h in metres per second.", f"{s} కి.మీ./గం. వేగాన్ని మీటర్లు/సెకనులో తెలపండి.",
                 [ms, *wrongs(rng, ms, [s * 18 / 5, ms + 5, ms * 2, ms - 2])], lambda v: f"{num(v)} m/s", lambda v: f"{num(v)} మీ./సె.")
    if t == 11:
        s = rng.choice([36, 54, 72, 90, 108])
        sec = rng.choice(range(6, 25))
        length = int(s * 5 / 18 * sec)
        return q(f"A train {length} m long is running at {s} km/h. In how many seconds will it pass a pole?",
                 f"{length} మీ. పొడవున్న రైలు {s} కి.మీ./గం. వేగంతో వెళ్తోంది. ఒక స్తంభాన్ని ఎన్ని సెకన్లలో దాటుతుంది?",
                 [sec, *wrongs(rng, sec, [sec + 2, sec * 2, sec - 3, round(length / s, 1)])],
                 lambda v: f"{num(v)} seconds", lambda v: f"{num(v)} సెకన్లు")


# ---------------- Advanced maths & mensuration ----------------

def maths(rng):
    t = rng.randrange(12)
    sq = lambda e, te: (lambda v: f"{num(v)} {e}", lambda v: f"{num(v)} {te}")
    if t == 0:
        l, b = rng.choice(range(6, 60)), rng.choice(range(4, 40))
        if l == b:
            return None
        c = l * b
        return q(f"Find the area of a rectangle of length {l} m and breadth {b} m.", f"పొడవు {l} మీ., వెడల్పు {b} మీ. ఉన్న దీర్ఘచతురస్రం వైశాల్యం ఎంత?",
                 [c, *wrongs(rng, c, [2 * (l + b), c + l, c - b, l + b])], *sq("sq m", "చ.మీ."))
    if t == 1:
        l, b = rng.choice(range(6, 60)), rng.choice(range(4, 40))
        if l == b:
            return None
        c = 2 * (l + b)
        return q(f"Find the perimeter of a rectangle of length {l} cm and breadth {b} cm.", f"పొడవు {l} సెం.మీ., వెడల్పు {b} సెం.మీ. ఉన్న దీర్ఘచతురస్రం చుట్టుకొలత ఎంత?",
                 [c, *wrongs(rng, c, [l * b, l + b, c + 4, c - 2])], *sq("cm", "సెం.మీ."))
    if t == 2:
        r = 7 * rng.choice(range(1, 8))
        c = 22 * r * r // 7
        return q(f"Find the area of a circle of radius {r} cm. (Take π = 22/7)", f"వ్యాసార్ధం {r} సెం.మీ. ఉన్న వృత్త వైశాల్యం ఎంత? (π = 22/7)",
                 [c, *wrongs(rng, c, [2 * 22 * r // 7, c * 2, 22 * r * r * 4 // 7, c + 22])], *sq("sq cm", "చ.సెం.మీ."))
    if t == 3:
        r = 7 * rng.choice(range(1, 10))
        c = 2 * 22 * r // 7
        return q(f"Find the circumference of a circle of radius {r} cm. (Take π = 22/7)", f"వ్యాసార్ధం {r} సెం.మీ. ఉన్న వృత్త పరిధి ఎంత? (π = 22/7)",
                 [c, *wrongs(rng, c, [c // 2, 22 * r * r // 7, c + 14, c * 2])], *sq("cm", "సెం.మీ."))
    if t == 4:
        b, h = rng.choice(range(4, 40, 2)), rng.choice(range(3, 30))
        c = b * h // 2
        return q(f"Find the area of a triangle with base {b} cm and height {h} cm.", f"భూమి {b} సెం.మీ., ఎత్తు {h} సెం.మీ. ఉన్న త్రిభుజ వైశాల్యం ఎంత?",
                 [c, *wrongs(rng, c, [b * h, b + h, c + b, c - h])], *sq("sq cm", "చ.సెం.మీ."))
    if t == 5:
        a = rng.choice(range(3, 21))
        c = a ** 3
        return q(f"Find the volume of a cube of side {a} cm.", f"భుజం {a} సెం.మీ. ఉన్న ఘనం ఘనపరిమాణం ఎంత?",
                 [c, *wrongs(rng, c, [a * a, 6 * a * a, c + a, 3 * a])], *sq("cu cm", "ఘ.సెం.మీ."))
    if t == 6:
        n = rng.choice(range(11, 80))
        c = n
        return q(f"Find the square root of {n * n}.", f"{n * n} యొక్క వర్గమూలం ఎంత?", [c, *wrongs(rng, c, [n + 1, n - 1, n + 2, n * 2])], num)
    if t == 7:
        a, b = rng.choice(range(4, 40)), rng.choice(range(4, 40))
        if a == b:
            return None
        l = a * b // math.gcd(a, b)
        return q(f"Find the LCM of {a} and {b}.", f"{a}, {b} ల క.సా.గు. (LCM) ఎంత?", [l, *wrongs(rng, l, [a * b if a * b != l else l * 2, l * 2 if a * b != l else l + b, l + a, l - b])], num)
    if t == 8:
        g = rng.choice(range(2, 20))
        a, b = g * rng.choice([2, 3, 5, 7]), g * rng.choice([4, 9, 11, 13])
        h = math.gcd(a, b)
        return q(f"Find the HCF of {a} and {b}.", f"{a}, {b} ల గ.సా.భా. (HCF) ఎంత?", [h, *wrongs(rng, h, [h * 2, h // 2 if h > 2 else h + 3, a * b // h, h + 1])], num)
    if t == 9:
        a, b, c, d = rng.choice(range(10, 99)), rng.choice(range(2, 13)), rng.choice(range(2, 13)), rng.choice(range(1, 40))
        v = a + b * c - d
        return q(f"Simplify: {a} + {b} × {c} − {d}", f"సూక్ష్మీకరించండి: {a} + {b} × {c} − {d}", [v, *wrongs(rng, v, [(a + b) * c - d, a + b * (c - d), v + 10, v - b])], num)
    if t == 10:
        x, y = rng.choice(range(1, 15)), rng.choice(range(1, 15))
        s, p = x + y, x * y
        v = s * s - 2 * p
        return q(f"If x + y = {s} and xy = {p}, find the value of x² + y².", f"x + y = {s}, xy = {p} అయితే x² + y² విలువ ఎంత?",
                 [v, *wrongs(rng, v, [s * s + 2 * p, s * s, v + p, s * s - p])], num)
    if t == 11:
        a, b, c = rng.choice([(3, 4, 5), (6, 8, 10), (5, 12, 13), (8, 15, 17), (9, 12, 15), (7, 24, 25), (12, 16, 20), (15, 20, 25), (20, 21, 29), (9, 40, 41)])
        return q(f"The two shorter sides of a right-angled triangle are {a} cm and {b} cm. Find the longest side (hypotenuse).",
                 f"ఒక లంబకోణ త్రిభుజంలో లంబ భుజాలు {a} సెం.మీ., {b} సెం.మీ. అయితే కర్ణం పొడవు ఎంత?",
                 [c, *wrongs(rng, c, [a + b, c + 1, c - 2, b + 2])], *sq("cm", "సెం.మీ."))


# ---------------- Reasoning ----------------

LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
WORDS = ["CAT", "DOG", "SUN", "PEN", "BOOK", "TREE", "FISH", "BIRD", "KING", "LAMP", "MILK", "ROSE", "GOLD", "RAIN", "STAR", "DESK", "SHIP", "CAKE", "BALL", "FARM", "LION", "TIGER", "WATER", "HOUSE", "PLANT", "TRAIN", "MANGO", "RIVER", "CLOCK", "SMILE"]


def shift(word, k):
    return "".join(LETTERS[(LETTERS.index(ch) + k) % 26] for ch in word)


def reasoning(rng):
    t = rng.randrange(9)
    nxt = "Find the next number in the series:", "శ్రేణిలో తర్వాతి సంఖ్యను కనుగొనండి:"
    if t == 0:
        a, d = rng.choice(range(1, 40)), rng.choice(range(2, 15))
        xs = [a + i * d for i in range(5)]
        c = a + 5 * d
        return q(f"{nxt[0]} {', '.join(map(str, xs))}, ?", f"{nxt[1]} {', '.join(map(str, xs))}, ?", [c, *wrongs(rng, c, [c + d, c - 1, c + 1, c + 2 * d])], num)
    if t == 1:
        a, r = rng.choice(range(1, 8)), rng.choice([2, 3])
        xs = [a * r ** i for i in range(5)]
        c = a * r ** 5
        return q(f"{nxt[0]} {', '.join(map(str, xs))}, ?", f"{nxt[1]} {', '.join(map(str, xs))}, ?", [c, *wrongs(rng, c, [c + xs[-1], c - r, xs[-1] * (r + 1), c + a])], num)
    if t == 2:
        s = rng.choice(range(1, 12))
        p = rng.choice([2, 3])
        xs = [(s + i) ** p for i in range(4)]
        c = (s + 4) ** p
        return q(f"{nxt[0]} {', '.join(map(str, xs))}, ?", f"{nxt[1]} {', '.join(map(str, xs))}, ?", [c, *wrongs(rng, c, [c + 1, c - 1, xs[-1] + (xs[-1] - xs[-2]), c + s])], num)
    if t == 3:
        a, d = rng.choice(range(1, 20)), rng.choice([1, 2, 3])
        xs = [a]
        for i in range(1, 5):
            xs.append(xs[-1] + d * i)
        c = xs[-1] + d * 5
        return q(f"{nxt[0]} {', '.join(map(str, xs))}, ?", f"{nxt[1]} {', '.join(map(str, xs))}, ?", [c, *wrongs(rng, c, [c + d, c - d, xs[-1] + d * 4, c + 1])], num)
    if t == 4:
        k = rng.choice([2, 3, 4])
        s = rng.choice(range(0, 26 - 5 * k))
        xs = [LETTERS[s + i * k] for i in range(4)]
        c = LETTERS[s + 4 * k]
        opts = [c, *wrongs(rng, c, [LETTERS[s + 4 * k + 1], LETTERS[s + 4 * k - 1], LETTERS[s + 5 * k], LETTERS[s + 3 * k + 1]])]
        return q(f"Find the next letter in the series: {', '.join(xs)}, ?", f"అక్షర శ్రేణిలో తర్వాతి అక్షరం ఏది: {', '.join(xs)}, ?", opts, str)
    if t == 5:
        w1, w2 = rng.sample(WORDS, 2)
        k = rng.choice([1, 2, 3, -1])
        c = shift(w2, k)
        opts = [c, *wrongs(rng, c, [shift(w2, k + 1), shift(w2, -k), shift(w2, k)[::-1], shift(w2, k + 2), shift(w2, k - 1 if k != 1 else 3)])]
        return q(f"In a certain code, {w1} is written as {shift(w1, k)}. How is {w2} written in that code?",
                 f"ఒక కోడ్ భాషలో {w1} ను {shift(w1, k)} గా రాస్తారు. అదే కోడ్‌లో {w2} ను ఎలా రాస్తారు?", opts, str)
    if t == 6:
        a, b = rng.sample(range(2, 16), 2)
        p = rng.choice([2, 3])
        c = b ** p
        return q(f"Find the missing term: {a} : {a ** p} :: {b} : ?", f"సంబంధాన్ని గుర్తించి ఖాళీని పూరించండి: {a} : {a ** p} :: {b} : ?",
                 [c, *wrongs(rng, c, [b ** (5 - p), b * p, c + b, c - 1])], num)
    if t == 7:
        a, b, c = rng.choice([(3, 4, 5), (6, 8, 10), (5, 12, 13), (8, 15, 17), (9, 12, 15), (12, 16, 20)])
        name, te = rng.choice([("Ravi", "రవి"), ("Sita", "సీత"), ("Kiran", "కిరణ్"), ("Anil", "అనిల్")])
        dirs = rng.choice([("North", "East", "ఉత్తరం", "తూర్పు"), ("South", "West", "దక్షిణం", "పడమర"), ("East", "South", "తూర్పు", "దక్షిణం"), ("West", "North", "పడమర", "ఉత్తరం")])
        return q(f"{name} walks {a} km towards {dirs[0]} and then {b} km towards {dirs[1]}. How far is {name} from the starting point?",
                 f"{te} {dirs[2]} వైపు {a} కి.మీ., తర్వాత {dirs[3]} వైపు {b} కి.మీ. నడిచారు. ప్రారంభ స్థానం నుండి ఎంత దూరంలో ఉన్నారు?",
                 [c, *wrongs(rng, c, [a + b, b - a if b > a else a - b + 1, c + 1, c - 1])], lambda v: f"{num(v)} km", lambda v: f"{num(v)} కి.మీ.")
    if t == 8:
        k = rng.choice(range(2, 25))
        right = rng.random() < 0.5
        c = LETTERS[26 - k] if right else LETTERS[k - 1]
        others = [LETTERS[(LETTERS.index(c) + d) % 26] for d in (1, -1, 2)]
        if right:
            return q(f"Which is the {k}th letter from the right end of the English alphabet?", f"ఆంగ్ల వర్ణమాలలో కుడి చివర నుండి {k}వ అక్షరం ఏది?", [c, *wrongs(rng, c, [LETTERS[k - 1], *others])], str)
        return q(f"Which is the {k}th letter of the English alphabet (from the left)?", f"ఆంగ్ల వర్ణమాలలో ఎడమ నుండి {k}వ అక్షరం ఏది?", [c, *wrongs(rng, c, [LETTERS[26 - k], *others])], str)


# ---------------- Mental ability ----------------

def mental(rng):
    t = rng.randrange(5)
    if t == 0:
        d = datetime.date(2024, 1, 1) + datetime.timedelta(days=rng.randrange(365 * 5))
        c = d.weekday()
        opts = [c, *wrongs(rng, c, [(c + 1) % 7, (c + 6) % 7, (c + 2) % 7, (c + 5) % 7])]
        return q(f"What day of the week is {d.day} {d.strftime('%B')} {d.year}?", f"{d.day} {TE_MONTHS[d.month - 1]} {d.year} ఏ వారం?",
                 opts, lambda v: EN_DAYS[v], lambda v: TE_DAYS[v])
    if t == 1:
        h, m = rng.choice(range(1, 13)), rng.choice([0, 10, 20, 30, 40, 50])
        ang = abs(30 * (h % 12) - 5.5 * m)
        ang = min(ang, 360 - ang)
        return q(f"What is the smaller angle between the hour hand and the minute hand of a clock at {h}:{m:02d}?",
                 f"గడియారంలో {h}:{m:02d} సమయంలో గంటల ముల్లు, నిమిషాల ముల్లు మధ్య చిన్న కోణం ఎంత?",
                 [ang, *wrongs(rng, ang, [abs(30 * h - 6 * m) % 360, ang + 15, 360 - ang if 360 - ang != ang else ang + 30, ang + 30])], lambda v: f"{num(v)}°")
    if t == 2:
        n, k = rng.choice(range(20, 60)), rng.choice(range(3, 19))
        c = n - k + 1
        return q(f"In a row of {n} students, Kiran is {k}th from the left. What is Kiran's position from the right?",
                 f"{n} మంది విద్యార్థుల వరుసలో కిరణ్ ఎడమ నుండి {k}వ స్థానంలో ఉన్నారు. కుడి నుండి కిరణ్ స్థానం ఎంత?",
                 [c, *wrongs(rng, c, [n - k, n - k + 2, k, c + 2])], num)
    if t == 3:
        a, b = rng.choice(range(5, 30)), rng.choice(range(5, 30))
        c = a + b - 1
        return q(f"In a row, Asha is {a}th from the left and {b}th from the right. How many people are in the row?",
                 f"ఒక వరుసలో ఆశా స్థానం ఎడమ నుండి {a}, కుడి నుండి {b}. ఆ వరుసలో మొత్తం ఎంత మంది ఉన్నారు?",
                 [c, *wrongs(rng, c, [a + b, a + b + 1, a + b - 2, abs(a - b) + 1])], num)
    if t == 4:
        son, k = rng.choice(range(5, 20)), rng.choice([3, 4, 5])
        s = son * (k + 1)
        return q(f"The sum of the ages of a father and his son is {s} years. The father is {k} times as old as the son. How old is the son?",
                 f"తండ్రి, కొడుకుల వయస్సుల మొత్తం {s} సంవత్సరాలు. తండ్రి వయస్సు కొడుకు వయస్సుకు {k} రెట్లు. కొడుకు వయస్సు ఎంత?",
                 [son, *wrongs(rng, son, [son * k, s // k, son + 2, son - 2])], lambda v: f"{num(v)} years", lambda v: f"{num(v)} సంవత్సరాలు")


def generated(bank_id, maker, seed, head=()):
    rng = random.Random(seed)
    rows, seen = list(head), {r["q"] for r in head}
    while len(rows) < COUNT + len(head):
        row = maker(rng)
        if not row or row["q"] in seen or len(set(row["a"])) < 4:
            continue
        seen.add(row["q"])
        rows.append(row)
    return {"id": bank_id, "questions": rows}


def fact_rows(items):
    """(english, telugu, [right, wrong x3], [telugu options] or None) -> rows."""
    out = []
    for en, te, a, at in items:
        row = {"q": en, "qt": te, "a": a}
        if at:
            assert len(at) == 4, en
            row["at"] = at
        out.append(row)
    return out


def main():
    banks = [
        generated("CE-ARI", arithmetic, 101),
        generated("CE-MAT", maths, 202),
        generated("CE-REA", reasoning, 303),
        generated("CE-MEN", mental, 404, head=fact_rows(FACTS["CE-MEN"])),
    ]
    banks += [{"id": bid, "questions": fact_rows(items)} for bid, items in FACTS.items() if bid != "CE-MEN"]
    # Explanations (shown in the review for wrong answers): written ones for fact rows, worked ones for templates.
    for b in banks:
        written = FACT_EXPLAIN.get(b["id"], [])
        assert len(written) == len(FACTS.get(b["id"], [])), f"{b['id']}: {len(written)} explanations for {len(FACTS.get(b['id'], []))} questions"
        for n, r in enumerate(b["questions"]):
            ex = written[n] if n < len(written) else explain_generated(r["q"], r["a"][0])
            assert ex, f"{b['id']} #{n}: no explanation for {r['q']}"
            r["e"], r["et"] = ex
    for b in banks:
        qs = [r["q"] for r in b["questions"]]
        assert len(qs) == len(set(qs)), f"{b['id']} has a repeated question"
        for r in b["questions"]:
            assert len(r["a"]) == 4 and len(set(r["a"])) == 4, f"{b['id']}: {r['q']}"
    json.dump(banks, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    for b in banks:
        print(f"{b['id']:7} {len(b['questions'])} questions")


if __name__ == "__main__":
    main()
