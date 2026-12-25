#!/usr/bin/env python3
"""Contrôle indépendant des solutions pas à pas (js/etapes.js).

Lit un fichier JSON [[chapitre, énoncé, réponse, [[phrase, calcul], …]], …] fabriqué par tests/etapes.js et refait
chaque calcul sans rien reprendre du code du site :
  - chaque égalité, inégalité ou arrondi écrit dans une étape est recalculé ;
  - une transformation d'expression en x est essayée avec plusieurs valeurs de x ;
  - une étape d'équation ou d'inéquation doit être vraie pour les mêmes x que l'énoncé, ni plus ni moins ;
  - la dernière étape doit donner la réponse attendue.
"""
import json, math, re, sys
from fractions import Fraction as F
from collections import Counter

M = "–"


class Illisible(Exception):
    pass


# ---------- lecture d'une expression écrite comme sur le site ----------
JETON = re.compile(r"\s*(?:(\d[\d ]*(?:,\d+)?)|(cos|sin|tan)|(angle [A-Z]{3})|([A-Z]{2}(?![a-z]))|([a-zA-Z]'?)|(\^\{)|(√\{)|([√²³°%|{}()\[\]+–×÷/]))")


def jetons(t):
    out, i = [], 0
    t = t.strip()
    while i < len(t):
        m = JETON.match(t, i)
        if not m or m.end() == i:
            raise Illisible(t)
        k = m.lastindex
        out.append((k, m.group(k).strip() if k == 1 else m.group(k)))
        i = m.end()
    return out


class Lecteur:
    def __init__(self, t, env):
        self.j, self.i, self.env = jetons(t), 0, env
        self.barre = False  # dans {a/b}, « / » sépare le haut et le bas

    def voir(self):
        return self.j[self.i][1] if self.i < len(self.j) else None

    def genre(self):
        return self.j[self.i][0] if self.i < len(self.j) else None

    def prendre(self, v=None):
        x = self.voir()
        if v is not None and x != v:
            raise Illisible("attendu %s, lu %s" % (v, x))
        self.i += 1
        return x

    def tout(self):
        v = self.somme()
        if self.i < len(self.j):
            raise Illisible("reste " + str(self.j[self.i:]))
        return v

    def somme(self):
        v = self.terme()
        while self.voir() in ("+", M):
            o = self.prendre()
            w = self.terme()
            v = v + w if o == "+" else v - w
        return v

    def terme(self):
        neg = False
        while self.voir() == M:
            self.prendre()
            neg = not neg
        v = self.facteur()
        while True:
            x = self.voir()
            if x == "×":
                self.prendre()
                if self.voir() == M:
                    self.prendre()
                    v = -v * self.facteur()
                else:
                    v = v * self.facteur()
            elif x == "÷" or (x == "/" and not self.barre):
                self.prendre()
                w = self.facteur()
                if w == 0:
                    raise ZeroDivisionError
                v = v / w
            elif x is not None and (self.genre() in (1, 2, 3, 4, 5, 7) or x in ("√", "(", "[", "{")):
                v = v * self.facteur()  # multiplication sous-entendue
            else:
                break
        return -v if neg else v

    def facteur(self):
        v = self.atome()
        while True:
            x = self.voir()
            if x == "²":
                self.prendre()
                v = v * v
            elif x == "³":
                self.prendre()
                v = v * v * v
            elif self.genre() == 6:
                self.prendre()
                n = self.somme()
                self.prendre("}")
                if isinstance(v, F) and F(n).denominator == 1:
                    v = v ** int(n)
                else:
                    v = float(v) ** float(n)
            elif x == "%":
                self.prendre()
                v = v / 100
            elif x == "°":
                self.prendre()
            else:
                return v

    def atome(self):
        g, x = self.genre(), self.voir()
        if g == 1:
            self.prendre()
            return F(x.replace(" ", "").replace(",", "."))
        if g == 2:
            self.prendre()
            self.prendre("(")
            a = self.somme()
            self.prendre(")")
            return getattr(math, x)(math.radians(float(a)))
        if g in (3, 4, 5):
            self.prendre()
            if x not in self.env:
                if g == 4 and x[0] in self.env and x[1] in self.env:  # « IR » : le produit I × R
                    return self.env[x[0]] * self.env[x[1]]
                raise Illisible("lettre inconnue " + x)
            return self.env[x]
        if x in ("(", "["):
            self.prendre()
            avant, self.barre = self.barre, False
            v = self.somme()
            self.barre = avant
            self.prendre(")" if x == "(" else "]")
            return v
        if x == "{":
            self.prendre()
            avant, self.barre = self.barre, True
            a = self.somme()
            self.prendre("/")
            b = self.somme()
            self.barre = avant
            self.prendre("}")
            if b == 0:
                raise ZeroDivisionError
            return a / b
        if g == 7:
            self.prendre()
            avant, self.barre = self.barre, False
            v = self.somme()
            self.barre = avant
            self.prendre("}")
            return racine(v)
        if x == "√":
            self.prendre()
            return racine(self.atome())
        if x == "|":
            self.prendre()
            v = self.somme()
            self.prendre("|")
            return abs(v)
        raise Illisible("jeton " + str(x))


def racine(v):
    if v < 0:
        raise Illisible("racine d'un négatif")
    if isinstance(v, F):
        n, d = math.isqrt(v.numerator), math.isqrt(v.denominator)
        if n * n == v.numerator and d * d == v.denominator:
            return F(n, d)
    return math.sqrt(float(v))


# dans {a + b/c} le trait de fraction coupe tout : on lit le numérateur entier puis le dénominateur entier
def valeur(t, env):
    # une barre de fraction « / » à l'intérieur d'accolades sépare deux sommes entières
    return Lecteur(t, env).tout()


UNITES = re.compile(r"(?<=\d) (?:cm[²³]?|mm|dm|km|min|kg|g|m|s|L|h|€|centièmes|dixièmes)(?![\w])")
REL = re.compile(r" (=|≈|<|>|≤|≥|≠) ")


def proche(a, b, tol=1e-9):
    return abs(float(a) - float(b)) <= tol * (1 + abs(float(a)) + abs(float(b)))


def vrai(op, a, b, tol):
    if op == "=":
        return a == b if isinstance(a, F) and isinstance(b, F) else proche(a, b)
    if op == "≈":
        return abs(float(a) - float(b)) <= tol
    if op == "≠":
        return a != b
    if op == "<":
        return a < b
    if op == ">":
        return a > b
    return a <= b if op == "≤" else a >= b


def chaine(t, env, tol=0.0501):
    """a = b = c : chaque maillon doit être vrai ; renvoie False dès qu'un maillon est faux"""
    p = REL.split(t)
    if len(p) < 3:
        raise Illisible("pas de relation : " + t)
    v = [valeur(x, env) for x in p[0::2]]
    return all(vrai(o, v[i], v[i + 1], tol) for i, o in enumerate(p[1::2]))


def morceaux(c):
    """sépare un calcul en affirmations : « a = b ; c = d », « a = b, donc c »"""
    c = UNITES.sub("", c)
    return [x.strip() for x in re.split(r" ; |, donc ", c)]


def nettoie(t):
    return UNITES.sub("", t).replace(" ", "").replace("{", "").replace("}", "")


ESSAIS = [F(2), F(-3), F(7, 2), F(-5, 3), F(11)]
IDENT = {"r4", "s7", "c6", "r16", "s8"}
EQUA = {"c7", "l1", "l2", "p1", "p2", "s10"}


def disjonction(t, env):
    """« x = 3 ou x = –2 » : vrai si l'une au moins est vraie"""
    return any(chaine(x, env) for x in t.split(" ou "))


def solutions(a):
    """les solutions écrites dans la réponse, pour les équations"""
    if a in ("aucune", "tout x"):
        return []
    out = []
    for p in a.split(" ; "):
        for s in ((" + ", " – ") if "±" in p else ("",)):
            q = p.replace("±", s.strip() if p.startswith("±") else s.strip())
            if p.startswith("±"):
                q = ("" if s == " + " else M) + p[1:]
            out.append(valeur(q, {}))
    return out


def env_geo(q, a):
    """longueurs et angles d'un triangle rectangle ou d'une figure de Thalès, retrouvés à partir de l'énoncé seul"""
    E = {}
    for n, v in re.findall(r"\b([A-Z]{2}) = ([\d ]+(?:,\d+)?)", q):
        E[n] = F(v.replace(" ", "").replace(",", "."))
    m = re.match(r"([A-Z])([A-Z])([A-Z]) rectangle en ([A-Z])", q)
    if m:
        A, B, C = m[1], m[2], m[3]
        assert m[4] == A
        ab, ac, bc = A + B, A + C, B + C
        ang = re.search(r"angle [A-Z]{3} = (\d+)°", q)
        if ang:
            g = math.radians(int(ang[1]))
            if bc in E:
                E[ab], E[ac] = float(E[bc]) * math.cos(g), float(E[bc]) * math.sin(g)
            elif ab in E:
                E[bc], E[ac] = float(E[ab]) / math.cos(g), float(E[ab]) * math.tan(g)
        elif ab in E and ac in E:
            E[bc] = racine(E[ab] ** 2 + E[ac] ** 2)
        elif bc in E and ab in E:
            E[ac] = racine(E[bc] ** 2 - E[ab] ** 2)
        elif bc in E and ac in E:
            E[ab] = racine(E[bc] ** 2 - E[ac] ** 2)
        E["angle " + A + B + C] = math.degrees(math.atan2(float(E[ac]), float(E[ab])))
    elif "(MN)" in q:
        k = E["AM"] / E["AB"] if "AM" in E and "AB" in E else E["AN"] / E["AC"]
        for p, g in (("AM", "AB"), ("AN", "AC"), ("MN", "BC")):
            if p in E and g not in E:
                E[g] = E[p] / k
            elif g in E and p not in E:
                E[p] = E[g] * k
            elif p not in E:
                E[g], E[p] = F(1), k
    return E


def verifie(code, q, a, S):
    pb = []
    env = env_geo(q, a) if re.search(r"[A-Z]{2} = ", q) else {}
    if code == "s11" and re.search(r": AB =$", q):
        z = [valeur(v, {}) for v in re.findall(r"–?\d+", q)]
        env = {"AB": racine((z[2] - z[0]) ** 2 + (z[3] - z[1]) ** 2)}
    branches = []
    base = None
    if code in EQUA:
        base = q[:-2] if q.endswith(" :") else q
    ligne = base  # dernière équation écrite, pour contrôler le passage de l'une à l'autre
    fonction = re.match(r"f\(x\) = (.*?)(?: ;|, f)", q)
    sols = solutions(a) if code in ("l1", "l2", "p1", "p2", "c7") else None
    grille = [F(n, 6) for n in range(-240, 241)] if code == "s10" else ESSAIS + (sols or [])
    for t, c in S:
        if not c:
            continue
        try:
            # objets qui ne sont pas des égalités : intervalle, coordonnées, liste rangée, réponse seule
            if re.match(r"^[\[\]]", c) and ";" in c:
                if c != a:
                    pb.append(("intervalle", c))
                continue
            if code in ("r10", "r15") and re.fullmatch(r"[\d ;]+", c) and ";" in c:
                L = [int(x) for x in re.sub(r"^\S+ de | =$", "", q).split(" ; ")]
                if [int(x) for x in c.split(" ; ")] != sorted(L):
                    pb.append(("liste", c))
                continue
            if code == "s9" and not re.search(r", \w = ", q):
                # formules : on tire des valeurs au hasard, on calcule la lettre cherchée, et chaque ligne doit rester vraie
                f, v = re.match(r"(.*) : (\w) =$", q).groups()
                pb += formule(f, v, c)
                continue
            if code in ("s11", "s12") and re.search(r"→|\(–?[\d,]+ ; –?[\d,]+\)$", c):
                if a not in c:
                    pb.append(("coordonnées", c))
                continue
            if code == "s12":
                pb += droites(q, a, c)
                continue
            if code in EQUA:
                if chiffres_seuls(c):  # une vérification, ou « 12 = 11 » quand il n'y a pas de solution
                    if not all(chaine(x, {}) for x in morceaux(c)) and a != "aucune":
                        pb.append(("vérification", c))
                    continue
                m = re.match(r"^([^√]*x.*), donc (x = [^±]*)$", c)
                if m and code == "p2":  # une équation parmi deux : elle et sa solution doivent s'accorder
                    for x in grille:
                        if chaine(m[1], {"x": x}) != chaine(m[2], {"x": x}):
                            pb.append(("branche", c, str(x)))
                            break
                    branches.append(valeur(m[2][4:], {}))
                    continue
                for piece in re.split(r" ; |, donc ", c):
                    if "±" in piece:
                        if solutions(re.sub(r"^x = ", "", piece)) != solutions(a) and nettoie(piece.split("x = ")[-1]) != nettoie(a):
                            pb.append(("±", piece))
                        continue
                    if "x" not in piece:
                        if not chaine(piece, {}):
                            pb.append(("calcul", piece))
                        continue
                    ident = est_identite(piece)
                    for x in grille:
                        e = {"x": x}
                        u, w = disjonction(base, e), (True if ident else disjonction(piece, e))
                        if ident and not chaine(piece, e):
                            pb.append(("identité", piece, str(x)))
                            break
                        if not ident and u != w:
                            pb.append(("pas équivalent", piece, str(x)))
                            break
                    if not ident and code in ("l1", "l2", "s10", "p1") and " ou " not in piece and "√" not in piece:
                        t2 = " ".join(REL.split(piece)[:3])
                        if not (code == "p1" and (")²" in ligne or t2.startswith("x = "))) and not transformation(ligne, t2):
                            pb.append(("passage", ligne, t2))
                        ligne = t2
                continue
            for piece in morceaux(c):
                if not REL.search(piece):
                    if isole(code, q, a, S, piece):
                        continue
                    if nettoie(piece) not in (nettoie(a), nettoie(a).lstrip("+")):
                        if code in IDENT and same_poly(piece, a):
                            continue
                        z = re.fullmatch(r"(–?\d*)(x²?)", piece)  # « 3 – 5 = –2, donc –2x² »
                        if code == "r4" and z and valeur({"": "1", M: M + "1"}.get(z[1], z[1]), {}) == valeur(REL.split(morceaux(c)[0])[-1], {}):
                            continue
                        pb.append(("affirmation", piece))
                    continue
                E = dict(env)
                if code in ("a12", "c12", "r9"):
                    if piece.startswith("P = "):  # la fraction, même non simplifiée, vaut la réponse
                        piece = piece[4:] + " = " + a
                if code in ("a13", "c13"):
                    if not comparaison(q, a, piece):
                        pb.append(("comparaison", piece))
                    continue
                if code == "r12" or code == "s13":
                    m = re.match(r"^([ab]) = (.*)$", piece)
                    if m:
                        piece = m[2]
                        if not REL.search(piece):
                            continue
                    if piece.startswith("f(x) = "):
                        if piece[7:] != a:
                            pb.append(("fonction", piece))
                        continue
                    m = re.match(r"^f\((–?\d+)\) = (–?\d+)$", piece)
                    if m:  # image donnée directement : on la recalcule avec la fonction de l'énoncé
                        if not fonction or valeur(fonction[1], {"x": valeur(m[1], {})}) != valeur(m[2], {}):
                            pb.append(("image fausse", piece))
                        continue
                    if fonction and "x" in piece:  # antécédent : même équation
                        y = re.search(r"antécédent de (–?\d+)", q)[1]
                        for x in ESSAIS + [valeur(a, {})]:
                            if chaine(fonction[1] + " = " + y, {"x": x}) != chaine(piece, {"x": x}):
                                pb.append(("pas équivalent", piece, str(x)))
                                break
                        continue
                if code == "s2" or code == "s1" or code in IDENT or code in ("r3",):
                    for x in ESSAIS[:4]:
                        E["x"], E["a"], E["b"] = x, F(3, 2) + abs(x), F(5)
                        if not chaine(piece, E):
                            pb.append(("faux", piece, str(x)))
                            break
                    continue
                if code == "s5" and "x" in piece:
                    for x in ESSAIS + [F(n) for n in range(-12, 13)]:
                        if chaine(piece, {"x": x}) != chaine(q[:-2], {"x": x}):
                            pb.append(("pas équivalent", piece, str(x)))
                            break
                    continue
                if code in ("r7", "r17"):
                    tol = 0.51 if piece.startswith("angle") else 0.0501
                    if not chaine(piece, E, tol):
                        pb.append(("faux", piece))
                    continue
                if re.match(r"^[A-Zvdy] = ", piece) and code in ("s9",):
                    piece = piece[4:]
                    if not REL.search(piece):
                        continue
                if code == "a1" and "≈" in piece:
                    x, y = [valeur(u, {}) for u in piece.split(" ≈ ")]
                    if abs(x - y) > (F(1, 20) if "dixième" in q else F(1, 200)):
                        pb.append(("arrondi", piece))
                    continue
                piece = re.sub(r"^([\d ]+) % de ([\d ,]+) = ", r"\1 % × \2 = ", piece)
                if not chaine(piece, E):
                    pb.append(("faux", piece))
        except (Illisible, AssertionError, KeyError, ZeroDivisionError, ValueError, AttributeError) as x:
            pb.append(("illisible", c, repr(x)[:90]))
    if branches and set(branches) != set(sols):
        pb.append(("branches", str(branches), a))
    # conclusion : la réponse attendue est bien donnée à la fin
    if not conclut(code, q, a, S, sols):
        pb.append(("conclusion", a, S[-1]))
    return pb


def isole(code, q, a, S, t):
    """un nombre ou un calcul écrit sans « = » : est-ce le bon ?"""
    try:
        v = valeur(t, {})
    except Exception:
        return False
    if code in ("a12", "c12", "r9"):  # nombre de cas favorables
        T = sum(int(x) for x in re.findall(r"(\d+) (?:rouge|bleue|verte)", q))
        return T and v / T == valeur(a, {})
    if code == "a11":  # un des morceaux de la durée, repris dans la somme finale
        return v in [valeur(x, {}) for x in re.split(r" \+ | = ", UNITES.sub("", S[-1][1]))[:-1]]
    if code in ("r3", "s1"):  # la partie avant « × 10ⁿ »
        return nettoie(a).startswith(nettoie(t) + "×10")
    try:
        return v == valeur(UNITES.sub("", a).lstrip("+"), {})
    except Exception:
        return False


def comparaison(q, a, t):
    """chaque ligne d'une comparaison parle bien des deux nombres de l'énoncé"""
    x, y = re.match(r"^(.*) … (.*) : ", q).groups()
    if not chaine(t, {}):
        return False
    if t == "%s %s %s" % (x, a, y):
        return True
    X, Y = valeur(x, {}), valeur(y, {})
    g, o, d = REL.split(t)[:3]
    G, D = valeur(g, {}), valeur(d, {})
    if o == "=":  # réécriture de l'un des deux nombres, ou de 1
        return G == D and G in (X, Y)
    if "{" in x or "{" in y:  # numérateurs au même dénominateur
        dx, dy = [int(re.search(r"/(\d+)", z)[1]) if "{" in z else 1 for z in (x, y)]
        m = dx * dy // math.gcd(dx, dy)
        return (G, D) in ((X * m, Y * m), (X * dx, Y * dy))
    if X < 0 and Y < 0:  # distances à zéro
        return {G, D} == {-X, -Y} and o == "<"
    if (G, D) == (math.floor(X), math.floor(Y)):
        return True
    return o == a and any((G, D) == ((X - math.floor(X)) * 10**n, (Y - math.floor(Y)) * 10**n) for n in (1, 2))


def cotes(t):
    g, o, d = REL.split(t)[:3]
    return g, o, d


def transformation(avant, apres):
    """passer d'une ligne à la suivante : réécrire, échanger, ajouter la même chose ou multiplier des deux côtés"""
    (g, o, d), (h, p, e) = cotes(avant), cotes(apres)
    A = [(valeur(g, {"x": x}), valeur(d, {"x": x})) for x in ESSAIS]
    B = [(valeur(h, {"x": x}), valeur(e, {"x": x})) for x in ESSAIS]
    for Z in (A, [(v, u) for u, v in A]):
        if all(b[0] - z[0] == b[1] - z[1] for z, b in zip(Z, B)):
            return True
        k = next((F(b[i]) / z[i] for z, b in zip(Z, B) for i in (0, 1) if z[i]), None)
        if k and all(b[0] == k * z[0] and b[1] == k * z[1] for z, b in zip(Z, B)):
            return True
    return False


def chiffres_seuls(c):
    return "x" not in c


def same_poly(p, q):
    try:
        return all(proche(valeur(p, {"x": x}), valeur(q, {"x": x})) for x in ESSAIS)
    except Exception:
        return False


def est_identite(piece):
    """« 3(x + 2) = 3x + 6 » est vraie pour tout x ; « 3x + 6 = 12 » non"""
    if " ou " in piece or not re.search(r" = ", piece) or re.search(r"[<>≤≥]", piece):
        return False
    try:
        return all(chaine(piece, {"x": x}) for x in (F(17, 13), F(-29, 7), F(101, 9), F(3, 11)))
    except (Illisible, ZeroDivisionError):
        return False


def formule(f, v, c):
    """remet des nombres dans une formule littérale"""
    import random
    R = random.Random(len(f) * 31 + ord(v))
    G, D = f.split(" = ")
    L = sorted(set(re.findall(r"[a-zA-Z]", f)))
    for _ in range(6):
        E = {x: F(R.randint(2, 40), R.randint(1, 5)) for x in L}
        # on ajuste la lettre cherchée par dichotomie pour que la formule soit vraie
        g = lambda z: float(valeur(G, {**E, v: z})) - float(valeur(D, {**E, v: z}))
        if f.startswith("c²"):
            E["c"] = E["a"] + E["b"] + 1
        lo, hi = 1e-6, 1e6
        if g(lo) * g(hi) > 0:
            lo, hi = -1e6, 1e6
            if g(lo) * g(hi) > 0:
                continue
        for _ in range(200):
            m = (lo + hi) / 2
            if g(lo) * g(m) <= 0:
                hi = m
            else:
                lo = m
        E[v] = (lo + hi) / 2
        p = c.split(" = ")
        w = [float(valeur(x, E)) for x in p]
        if any(abs(x - w[0]) > 1e-5 * (1 + abs(w[0])) for x in w):
            return [("formule", c, str(w))]
    return []


def lire_droite(t, x):
    return valeur(t, {"x": x})


def droites(q, a, c):
    """droites et systèmes : on connaît la solution, chaque ligne doit la respecter"""
    pb = []
    m = re.match(r"^A\((.*) ; (.*)\), B\((.*) ; (.*)\) : ", q) or None
    sy = re.match(r"^\((–?\d+) ; (–?\d+)\)$", a)
    if c == a:
        return pb
    if sy:
        X, Y = valeur(sy[1], {}), valeur(sy[2], {})
        for piece in re.split(r" et |, donc ", c):
            if not all_true(piece, {"x": X, "y": Y}):
                pb.append(("système", piece))
        return pb
    for piece in re.split(r" ; ", c):
        t = re.sub(r"^[mp] = ", "", piece)
        if t.startswith("y = "):
            continue
        if REL.search(t):
            if not chaine(t, {}):
                pb.append(("faux", piece))
    # le coefficient m et l'ordonnée p doivent donner une droite qui passe par les points
    if m and c.startswith("m = "):
        xa, ya, xb, yb = [valeur(z, {}) for z in m.groups()]
        if valeur(re.split(" = ", c)[-1], {}) != (yb - ya) / (xb - xa):
            pb.append(("pente", c))
    return pb


def all_true(p, E):
    return chaine(p, E)


def conclut(code, q, a, S, sols):
    t, c = S[-1]
    fin = t + " " + c
    if a == "aucune":
        return "aucune solution" in t
    if a == "tout x":
        return "tous les nombres" in t
    if sols is not None:
        tout = " ".join(x for _, x in S if x)
        if "±" in a:
            return nettoie(a) in nettoie(tout)
        trouves = set()
        for _, x in S:
            for m in re.finditer(r"x = ([^=;]*?)(?= ou |$|,)", x):
                try:
                    trouves.add(valeur(m[1], {}))
                except Exception:
                    pass
            for m in re.finditer(r"x = [^o]*= ([^=]*?)$", x):
                try:
                    trouves.add(valeur(m[1], {}))
                except Exception:
                    pass
        return all(any(proche(s, z) for z in trouves) for s in sols)
    if code == "s10":
        return c == a
    if nettoie(a) in nettoie(fin) or nettoie(a) in fin.replace(" ", ""):
        return True
    # même nombre écrit autrement
    try:
        last = REL.split(morceaux(c)[-1])[-1]
        va = valeur(UNITES.sub("", a).lstrip("+"), {"x": F(7, 3)})
        return any(proche(va, valeur(UNITES.sub("", REL.split(x)[-1]).lstrip("+"), {"x": F(7, 3)})) for _, y in S[-2:] if y for x in morceaux(y))
    except Exception:
        return False


def un(x):
    if not x[3]:  # « x = 24 » n'a rien à résoudre
        return x[0], x[1], x[2], [] if re.fullmatch(r"x = –?\d+", x[1]) else [("sans solution",)], 0
    return x[0], x[1], x[2], verifie(*x), sum(1 for _, c in x[3] if c)


if __name__ == "__main__":
    from multiprocessing import Pool
    D = json.load(open(sys.argv[1]))
    n, mal, ex, lignes = Counter(), Counter(), {}, 0
    with Pool() as pool:
        for code, q, a, P, k in pool.imap_unordered(un, D, 400):
            n[code] += 1
            lignes += k
            if P:
                mal[code] += 1
                ex.setdefault(code, []).append((q, a, P))
    print("%d questions, %d lignes de calcul, %d chapitres ; questions avec un défaut : %d" % (sum(n.values()), lignes, len(n), sum(mal.values())))
    for c in sorted(mal, key=lambda c: -mal[c]):
        print("  %s %d/%d" % (c, mal[c], n[c]))
        for q, a, P in ex[c][:int(sys.argv[2]) if len(sys.argv) > 2 else 2]:
            print("     ", q, "→", a, "|", P[:2])
    sys.exit(1 if mal else 0)
