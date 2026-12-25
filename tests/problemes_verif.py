"""Contrôle des problèmes de js/problemes.js, sans utiliser son code.

    python3 tests/problemes_verif.py problemes.json [nombre d'exemples à montrer]

problemes.json : liste de { id, t, r, v, u, k, e: [{t, c}], s, x: [[valeur, conseil]] }, fabriquée par tests/problemes.js.
Pour chaque problème : on lit les nombres dans l'énoncé, on refait le problème avec d'autres calculs, on compare la réponse,
puis on refait chaque ligne de calcul des étapes et on vérifie que la phrase finale donne bien la réponse."""
import json
import math
import re
import sys
from fractions import Fraction as Fr

N = r"(–?\d+(?: \d{3})*(?:,\d+)?)"  # un nombre écrit à la française
G = r"\{(\d+)/(\d+)\}"  # une fraction
NOMS = {"Léo": "il", "Inès": "elle", "Adam": "il", "Lina": "elle", "Noé": "il", "Jade": "elle", "Yanis": "il", "Sarah": "elle", "Hugo": "il", "Aya": "elle"}


def n(s):
    return Fr(s.replace(" ", "").replace("–", "-").replace(",", "."))


def racine(x):
    x = Fr(x)
    a, b = math.isqrt(x.numerator), math.isqrt(x.denominator)
    assert a * a == x.numerator and b * b == x.denominator, "racine non exacte"
    return Fr(a, b)


def minutes(h, m):
    return int(h) * 60 + int(m or 0)


def arrondi(x, pas):
    return Fr(math.floor(x / pas + 0.5)) * Fr(str(pas))


# ---------- une solution par modèle : (expression de l'énoncé, calcul) ; le calcul renvoie la valeur attendue
#            ou (valeur, variables utiles pour relire les étapes) ----------
def plein(q, k):  # combien de fois k pour contenir q, en comptant une par une
    i = 0
    while i * k < q:
        i += 1
    return Fr(i)


def tant_que(cond):
    i = 1
    while not cond(i):
        i += 1
    return Fr(i)


PARTS = {"la moitié": Fr(1, 2), "le tiers": Fr(1, 3), "le quart": Fr(1, 4), "le cinquième": Fr(1, 5)}
DUR = r"(\d+) h(?: (\d+) min)?"
SOLDE = (rf"^(?:Un|Une) [\w' ]+ coûte {N} €\. Il est soldé à –{N} %\. Quel est son nouveau prix \?$", lambda a, t: n(a) - n(a) / 100 * n(t))


def evolution(s1, a, s2, b):
    f = lambda s, x: 100 + n(x) if s == "augmente" else 100 - n(x)
    return f(s1, a) * f(s2, b) / 100 - 100


def tirages(r, b):
    B = ["r"] * int(r) + ["b"] * int(b)
    return Fr(sum(1 for i in B for j in B if i == j == "r"), len(B) ** 2)


def parallelogramme(*z):
    ax, ay, bx, by, cx, cy = map(n, z)
    d = (ax + cx - bx, ay + cy - by)  # les diagonales [AC] et [BD] ont le même milieu
    return d


M = {
    "6.0": (rf"^Un cahier coûte {N} € et un stylo {N} €\. (\w+) achète {N} cahiers et {N} stylos, et paie avec un billet de {N} €\. Combien doit-on lui rendre \?$", lambda a, b, q, c, d, K: n(K) - sum([n(a)] * int(c)) - sum([n(b)] * int(d))),
    "6.1": (r"^Un film commence à (\d+) h(?: (\d\d))? et dure 1 h (\d+) min\. À quelle heure finit-il \?$", lambda h, m, d: Fr(minutes(h, m) + 60 + int(d))),
    "6.2": (rf"^Un jardin rectangulaire mesure {N} m sur {N} m\. On l'entoure d'un grillage à {N} € le mètre\. Combien coûte le grillage \?$", lambda L, l, p: (n(L) + n(l) + n(L) + n(l)) * n(p)),
    "6.3": (rf"^Dans une classe de {N} élèves, les {G} mangent à la cantine\. Combien d'élèves n'y mangent pas \?$", lambda q, a, b: n(q) * (1 - Fr(int(a), int(b)))),
    "6.4": (rf"^(?:On range {N} œufs dans des boîtes de {N}\. Combien de boîtes faut-il pour les ranger tous \?|{N} élèves partent en minibus\. Un minibus a {N} places pour les élèves\. Combien de minibus faut-il \?|Un album contient {N} photos par page\. Combien de pages faut-il pour coller {N} photos \?)$",
            lambda a, b, c, d, e, f: plein(n(a or c or f), n(b or d or e))),
    "6.5": (rf"^(\w+) a {N} fois plus de cartes (que |qu')(\w+)\. En tout, cela fait {N} cartes\. Combien de cartes a (\w+) \?$", lambda a, k, q, b, T, c: tant_que(lambda x: x + x * n(k) == n(T)) if b == c and a != b else None),
    "6.6": (rf"^(\w+) a {N} €\. C'est {N} € de plus (que |qu')(\w+)\. Combien d'argent (\w+) a-t-(il|elle) \?$", lambda a, A, d, q, b, c, il: n(A) - n(d) if b == c and a != b and NOMS[b] == il else None),
    "6.7": (rf"^{N} (kg|m|L) de ([\w ]+) coûtent {N} €\. Combien coûtent {N} (kg|m|L) \?$", lambda q, u, w, p, m, u2: n(p) * n(m) / n(q) if u == u2 else None),
    "6.8": (rf"^Un jardinier sème du gazon sur un terrain rectangulaire de {N} m sur {N} m\. Il faut 1 kg de graines pour {N} m²\. Combien de kilos de graines lui faut-il \?$", lambda L, l, k: n(L) * n(l) / n(k)),
    "6.9": SOLDE,
    "6.10": (rf"^Un randonneur doit marcher {N} km\. Il fait {N} km le matin, et {N} km de plus l'après-midi que le matin\. Combien de kilomètres lui reste-t-il à faire \?$", lambda D, a, p: n(D) - 2 * n(a) - n(p)),
    "5.0": (rf"^À 6 h, il fait {N} °C\. La température monte de {N} °C jusqu'à midi, puis baisse de {N} °C jusqu'au soir\. Quelle température fait-il le soir \?$", lambda a, b, c: n(a) + n(b) - n(c)),
    "5.1": (rf"^Une recette pour {N} personnes demande {N} g de riz\. Quelle quantité de riz faut-il pour {N} personnes \?$", lambda p, g, q: n(q) * n(g) / n(p)),
    "5.2": (rf"^Un aquarium a la forme d'un pavé droit : {N} cm de long, {N} cm de large, {N} cm de haut\. Combien de litres d'eau contient-il quand il est plein \? \(1 L = 1 000 cm³\)$", lambda a, b, c: n(a) / 10 * n(b) / 10 * n(c) / 10),  # en dm : 1 dm³ = 1 L
    "5.3": (rf"^Un triangle équilatéral a le même périmètre qu'un carré de {N} cm de côté\. Combien mesure un côté du triangle \?$", lambda c: n(c) * 4 / 3),
    "5.4": (rf"^Pour une boisson, on mélange du sirop et de l'eau dans le ratio (\d+):(\d+)\. On veut {N} cL de boisson\. Combien de centilitres de sirop faut-il \?$", lambda a, b, T: n(T) * Fr(int(a), int(a) + int(b))),
    "5.5": (rf"^{N} adultes et {N} enfants vont au cinéma\. Une place adulte coûte {N} €, une place enfant {N} €\. Ils ont une réduction de {N} € sur le total\. Combien paient-ils \?$", lambda A, E, p, q, R: n(A) * n(p) + n(E) * n(q) - n(R)),
    "5.6": (rf"^Un jardin est planté de tomates sur {G} de sa surface, et de salades sur {G}\. Le reste est en fleurs\. Quelle fraction du jardin est en fleurs \?$", lambda a, b, c, d: 1 - Fr(int(a), int(b)) - Fr(int(c), int(d))),
    "5.7": (rf"^Un terrain rectangulaire a une aire de {N} m² et une largeur de {N} m\. Quel est son périmètre \?$", lambda A, l: 2 * (n(A) / n(l) + n(l))),
    "5.8": (rf"^Vu de face, un toit forme un triangle isocèle\. L'angle au sommet mesure {N}°\. Combien mesure chaque angle de la base \?$", lambda S: (180 - n(S)) / 2),
    "5.9": (rf"^Une équipe a joué 5 matchs\. Elle a marqué {N} buts par match en moyenne\. Aux quatre premiers matchs, elle a marqué {N}, {N}, {N} et {N} buts?\. Combien de buts a-t-elle marqués au cinquième \?$", lambda m, *L: tant_que(lambda x: Fr(sum(n(z) for z in L) + x, 5) == n(m))),
    "5.10": (rf"^Deux bus partent ensemble de la gare à 8 h\. Le premier part toutes les {N} minutes, le second toutes les {N} minutes\. Dans combien de minutes partiront-ils à nouveau ensemble \?$", lambda a, b: tant_que(lambda x: x % n(a) == 0 and x % n(b) == 0)),
    "5.11": (rf"^Dans une tombola, {N} billets sont vendus et {N} sont gagnants\. On achète un billet\. Quelle est la probabilité de perdre \?$", lambda t, g: 1 - n(g) / n(t)),
    "4.0": (rf"^Une échelle de {N} m est posée contre un mur vertical\. Son pied est à {N} m du mur\. À quelle hauteur touche-t-elle le mur \?$", lambda c, a: racine((n(c) - n(a)) * (n(c) + n(a)))),
    "4.1": (rf"^Un train parcourt {N} km en {DUR}\. À la même vitesse, quelle distance parcourt-il en {DUR} \?$", lambda d, h, m, H, K: n(d) * minutes(H, K) / minutes(h, m)),
    "4.2": SOLDE,
    "4.3": (rf"^Dans un collège, {N} élèves viennent à vélo\. C'est {N} % des élèves\. Combien d'élèves y a-t-il dans ce collège \?$", lambda p, t: n(p) / (n(t) / 100)),
    "4.4": (rf"^Un club demande {N} € d'inscription, puis {N} € par séance\. (\w+) a payé {N} € en tout\. Combien de séances cela fait-il \?$", lambda a, s, q, T: tant_que(lambda x: n(a) + x * n(s) == n(T))),
    "4.5": (rf"^(\w+) a eu {N}, {N} et {N} aux trois premiers contrôles\. Quelle note faut-il au quatrième pour avoir {N} de moyenne \?$", lambda q, a, b, c, m: tant_que(lambda x: (n(a) + n(b) + n(c) + x) / 4 == n(m))),
    "4.6": (rf"^Un enfant de {N} m se tient debout à {N} m d'un lampadaire\. Son ombre mesure {N} m\. Quelle est la hauteur du lampadaire \?$", lambda h, D, o: n(h) + n(h) * n(D) / n(o)),
    "4.7": (rf"^Un câble de {N} m relie le haut d'un mât au sol\. Il fait un angle de {N}° avec le sol\. À quelle distance du pied du mât est-il fixé \? Arrondir au dixième de mètre\.$", lambda L, g: (arrondi(float(n(L)) * math.sin(math.radians(90 - float(n(g)))), 0.1), {"distance": float(n(L)) * math.cos(math.radians(float(n(g))))})),
    "4.8": (rf"^Un réservoir est rempli aux {G}\. On utilise (la moitié|le tiers|le quart|le cinquième) de cette eau\. Quelle fraction du réservoir contient encore de l'eau \?$", lambda a, b, w: Fr(int(a), int(b)) - Fr(int(a), int(b)) * PARTS[w]),
    "4.9": (rf"^Une goutte d'eau contient environ {N} × 10\^\{{–5\}} L\. Combien faut-il de gouttes pour remplir une bouteille de {N} L \?$", lambda m, V: n(V) * 100000 / n(m)),
    "4.10": (rf"^Un cycliste roule à {N} km/h\. Combien de minutes met-il pour parcourir {N} km \?$", lambda v, d: n(d) / (n(v) / 60)),
    "4.11": (rf"^La largeur d'un rectangle est x cm\. Sa longueur fait {N} cm de plus que sa largeur\. Écrire son périmètre en fonction de x, sous forme réduite\.$", lambda k: lambda x: x + (x + n(k)) + x + (x + n(k))),
    "3.0": (rf"^Un bâton vertical de {N} m a une ombre de {N} m\. Au même moment, un arbre a une ombre de {N} m\. Quelle est la hauteur de l'arbre \?$", lambda b, o, O: n(b) / n(o) * n(O)),
    "3.1": (rf"^Un loyer de {N} € augmente de {N} %\. Quel est le nouveau loyer \?$", lambda L, t: n(L) + n(L) * n(t) / 100),
    "3.2": (rf"^Une fleuriste a {N} roses et {N} tulipes\. Elle veut faire le plus grand nombre possible de bouquets identiques, en utilisant toutes les fleurs\. Combien de bouquets peut-elle faire \?$", lambda a, b: Fr(max(d for d in range(1, int(n(a)) + 1) if n(a) % d == 0 and n(b) % d == 0))),
    "3.3": (rf"^Une piscine propose deux tarifs : {N} € par entrée, ou un abonnement de {N} € puis {N} € par entrée\. À partir de combien d'entrées l'abonnement coûte-t-il moins cher \?$", lambda p, A, q: tant_que(lambda x: n(A) + x * n(q) < x * n(p))),
    "3.4": (rf"^Un ballon-sonde monte\. Au sol, il fait {N} °C\. À x km de hauteur, la température est environ f\(x\) = {N} – {N}x\. À quelle hauteur, en km, fait-il {N} °C \?$", lambda T, U, a, y: (n(T) - n(y)) / n(a) if T == U else None),
    "3.5": (rf"^Un avion décolle et monte tout droit, avec un angle de {N}° par rapport au sol\. Quelle est son altitude quand il a survolé {N} m de sol \? Arrondir au mètre\.$", lambda g, D: (arrondi(float(n(D)) * math.sin(math.radians(float(n(g)))) / math.cos(math.radians(float(n(g)))), 1), {"altitude": float(n(D)) * math.tan(math.radians(float(n(g))))})),
    "3.6": (rf"^Un prix (augmente|baisse) de {N} %, puis (augmente|baisse) de {N} %\. Quelle est l'évolution globale, en pourcentage \?$", evolution),
    "3.7": (rf"^Un groupe de {N} élèves a {N} de moyenne à un contrôle\. Un élève de plus le passe et obtient {N}\. Quelle est la nouvelle moyenne \?$", lambda q, m, y: sum([n(m)] * int(q) + [n(y)]) / (int(q) + 1)),
    "3.8": (rf"^Une urne contient {N} boules rouges et {N} boules? bleues?\. On tire une boule, on la remet, puis on en tire une autre\. Quelle est la probabilité de tirer deux boules rouges \?$", tirages),
    "3.9": (rf"^Quand on ajoute {N} cm au côté d'un carré, son aire augmente de {N} cm²\. Combien mesurait le côté au départ \?$", lambda k, g: tant_que(lambda x: (x + n(k)) ** 2 == x * x + n(g))),
    "3.10": (rf"^(Une voiture|Un cycliste) parcourt {N} km à {N} km/h, puis revient par la même route à {N} km/h\. Quelle est sa vitesse moyenne sur l'aller-retour \?$", lambda w, D, a, b: 2 / (1 / n(a) + 1 / n(b))),
    "2.0": (rf"^Un prix augmente de {N} %\. De quel pourcentage doit-il ensuite baisser pour revenir au prix de départ \?$", lambda a: n(a) / (100 + n(a)) * 100),
    "2.1": (rf"^Un club demande {N} € d'inscription, puis {N} € par séance\. Avec un budget de {N} €, combien de séances peut-on faire au maximum \?$", lambda a, b, T: tant_que(lambda x: n(a) + (x + 1) * n(b) > n(T))),
    "2.2": (rf"^La lumière parcourt 3 × 10\^\{{8\}} m par seconde\. Combien de secondes met-elle pour parcourir {N} × 10\^\{{(\d+)\}} m \?$", lambda m, e: n(m) * 10 ** int(e) / (3 * 10 ** 8)),
    "2.3": (rf"^On donne A\({N} ; {N}\), B\({N} ; {N}\) et C\({N} ; {N}\)\. Quelles sont les coordonnées du point D pour que ABCD soit un parallélogramme \?$", parallelogramme),
    "2.4": (rf"^Une population augmente de {N} % par an\. De quel pourcentage augmente-t-elle en (deux|trois) ans \?$", lambda t, a: 100 * math.prod([1 + n(t) / 100] * {"deux": 2, "trois": 3}[a]) - 100),
    "2.5": (rf"^Une machine coupe des tiges de {N} mm\. Une tige est acceptée si l'écart ne dépasse pas {N} mm\. À quel intervalle doit appartenir sa longueur, en mm \?$", lambda c, d: ("[", n(c) - n(d), n(c) + n(d), "]")),
    "2.6": (rf"^La tension U \(en volts\), la résistance R \(en ohms\) et l'intensité I \(en ampères\) sont liées par U = RI\. Quelle est l'intensité quand U = {N} V et R = {N} Ω \?$", lambda U, R: (n(U) / n(R), {"U": n(U), "R": n(R), "I": n(U) / n(R)})),
    "2.7": (rf"^Un terrain carré a la même aire qu'un terrain rectangulaire de {N} m sur {N} m\. Combien mesure son côté \?$", lambda a, b: racine(n(a) * n(b))),
    "2.8": (rf"^Dans un lycée, {N} % des élèves sont en filière générale\. Parmi eux, {N} % étudient l'espagnol\. Quel pourcentage des élèves du lycée sont en filière générale et étudient l'espagnol \?$", lambda a, b: n(a) * n(b) / 100),
    "2.9": (rf"^Un objet tombe d'une hauteur de {N} m\. Au bout de t secondes, il est à h\(t\) = {N} – 5t² mètres du sol\. Au bout de combien de secondes touche-t-il le sol \?$", lambda h, H: tant_que(lambda x: n(H) - 5 * x * x == 0) if h == H else None),
    "2.10": (rf"^Pour un téléphone, le forfait A coûte {N} € par mois, plus {N} € par Go\. Le forfait B coûte {N} € par Go, sans abonnement\. Pour combien de Go les deux forfaits coûtent-ils le même prix \?$", lambda a, b, c: tant_que(lambda x: n(a) + n(b) * x == n(c) * x)),
    "2.11": (rf"^Dans un repère orthonormé, A\({N} ; {N}\), B\({N} ; {N}\) et C\({N} ; {N}\)\. Montrer que le triangle ABC est rectangle isocèle en B\.$", None),
}


# ---------- relire un calcul ----------
class Illisible(Exception):
    pass


UNITES = r"(?<=[\d)]) ?(?:km/h|cm³|cm²|cm|cL|km|kg|m²|m|g|L|€|%|°(?!\)))(?![a-zà-ÿ])"


def heures(t):  # « 14 h 35 », « 1 h », « 25 min » en minutes
    t = re.sub(r"(\d+) h (\d+)(?: min)?", lambda m: str(minutes(m[1], m[2])), t)
    t = re.sub(r"(\d+) h(?!\w)", lambda m: str(60 * int(m[1])), t)
    return re.sub(r"(\d+) min(?!\w)", r"\1", t)


def vaut(t, env):
    """valeur d'une expression ; Fraction si possible, sinon nombre à virgule"""
    s = re.sub(UNITES, "", t).strip()
    s = re.sub(r"(\d) (?=\d{3}(?!\d))", r"\1", s)
    s = re.sub(r"(\d),(\d)", r"\1.\2", s)
    s = re.sub(r"√\{([^{}]*)\}", r"R(\1)", s)
    s = re.sub(r"(cos|tan)\(([\d.]+)°\)", r"\1(\2)", s)
    s = re.sub(r"\^\{([^{}]*)\}", r"**(\1)", s)
    s = re.sub(r"\{([^{}/]*)/([^{}/]*)\}", r"((\1)/(\2))", s)
    s = s.replace("²", "**2").replace("×", "*").replace("÷", "/").replace("–", "-")
    s = re.sub(r"(\d)\s*(?=[xt](?![a-z]))", r"\1*", s)
    s = re.sub(r"(\d)\s*(?=\()", r"\1*", s)
    s = re.sub(r"\)\s*(?=[\dx(])", r")*", s)
    noms = {k: v for k, v in env.items()}
    s = re.sub(r"\d+(?:\.\d+)?", lambda m: f"F('{m[0]}')", s)
    libres = set(re.findall(r"[A-Za-zà-ÿ]+", re.sub(r"F\('[\d.]+'\)", "", s))) - set(noms) - {"R", "cos", "tan"} | ({"R"} if "R(" not in s and "R" in s and "R" not in noms else set())
    if libres:
        raise Illisible("mots inconnus " + ", ".join(sorted(libres)) + " dans " + t)
    fr = {"F": Fr, "cos": lambda d: math.cos(math.radians(float(d))), "tan": lambda d: math.tan(math.radians(float(d))), "__builtins__": {}}
    if "R(" in s:
        fr["R"] = racine
    fr.update({k: v for k, v in noms.items() if not (k == "R" and "R(" in s)})
    try:
        return eval(s, fr)  # expression construite ci-dessus : chiffres, opérations et noms connus seulement
    except Exception as x:
        raise Illisible(f"{t} → {s} : {x}")


def pareil(a, b, tol=0):
    if isinstance(a, Fr) and isinstance(b, Fr) and not tol:
        return a == b
    return abs(float(a) - float(b)) <= (tol or 1e-6 * (1 + abs(float(a))))


def relire(c, env, code, p, m):
    """renvoie la liste des défauts d'une ligne de calcul"""
    pb = []
    if code == "6.1":
        c = heures(c)
    if code == "5.10":  # listes de multiples
        return pb
    if re.match(r"^\[", c):
        return pb if c == p["r"] else [("intervalle faux", c)]
    for piece in re.split(r" ; ", c):
        if piece.startswith("P = "):
            piece = piece[4:]
            if "=" not in piece:  # une probabilité posée : cas favorables sur nombre total
                attendu = Fr(int(m[1]), int(m[1]) + int(m[2])) if code == "3.8" else 1 - n(m[2]) / n(m[1])
                if vaut(piece, env) != attendu:
                    pb.append(("probabilité fausse", piece))
                continue
        P = re.split(r" (=|≈|≤) ", piece)
        if len(P) < 3:
            pb.append(("rien à vérifier", piece))
            continue
        if code == "2.1" and "x" in piece and "≤" in P:  # vrai pour la réponse, faux pour une séance de plus
            juste = [float(vaut(P[0], {"x": env["x"] + k})) <= float(vaut(P[2], {})) + 1e-9 for k in (0, 1)]
            if juste != [True, False]:
                pb.append(("inéquation qui n'a pas les mêmes solutions", piece))
        V = [vaut(x, env) for x in P[0::2]]
        for i, op in enumerate(P[1::2]):
            a, b = V[i], V[i + 1]
            if op == "=" and not pareil(a, b):
                pb.append(("égalité fausse", piece))
            if op == "≈" and not (pareil(a, b, 0.051) or pareil(a, b, 0.51) and code == "3.5"):
                pb.append(("arrondi faux", piece))
            if op == "≤" and not float(a) <= float(b) + 1e-9:
                pb.append(("inégalité fausse", piece))
    return pb


def lit_reponse(p):
    """valeur de la réponse écrite, relue sans l'aide du champ v"""
    r = p["r"]
    m = re.match(r"^(\d+) h(?: (\d\d))?$", r)
    if m:
        return Fr(minutes(m[1], m[2]))
    m = re.match(rf"^\({N} ; {N}\)$", r)
    if m:
        return n(m[1]), n(m[2])
    m = re.match(rf"^\[{N} ; {N}\]$", r)
    if m:
        return "[", n(m[1]), n(m[2]), "]"
    m = re.match(rf"^{G}$", r)
    if m:
        a, b = int(m[1]), int(m[2])
        assert math.gcd(a, b) == 1 and b > 1, "fraction non simplifiée"
        return Fr(a, b)
    m = re.match(rf"^\+?{N}(?: ?(?:€|km/h|km|kg|cm|cL|m|g|L|s|A|Go|min|%|°C|°|élèves|boîtes|minibus|pages|cartes|buts?|séances|gouttes|bouquets|entrées))?$", r)
    if m:
        return n(m[1])
    return r


def controle(p):
    code = p["id"][1:].rsplit(".", 1)[0]
    pb = []
    E, f = M[code]
    m = re.match(E, p["t"])
    if not m:
        return [("énoncé non reconnu", p["t"])]
    texte = " ".join([p["t"], p["s"]] + [x["t"] + " " + x["c"] for x in p["e"]] + [str(x[1]) for x in p["x"]])
    for mal in ["undefined", "NaN", "  ", " .", " ,", "null", "Infinity", "[object"]:
        if mal in texte:
            pb.append(("texte abîmé", mal))
    for w in NOMS:
        if re.search(rf"\b(que|de) {w}\b", texte) and w[0] in "AIE":
            pb.append(("élision oubliée", w))
        if re.search(rf"(qu'|d'){w}\b", texte) and w[0] not in "AIE":
            pb.append(("élision en trop", w))
    if re.search(r"\d,\d{5,}", texte):
        pb.append(("nombre à rallonge", re.search(r"\d+,\d{5,}", texte)[0]))
    env = {}
    if code == "2.11":
        ax, ay, bx, by, cx, cy = map(n, m.groups())
        d = lambda u, v, w, z: (u - w) ** 2 + (v - z) ** 2
        env = {"AB": racine2(d(ax, ay, bx, by)), "BC": racine2(d(bx, by, cx, cy)), "AC": racine2(d(ax, ay, cx, cy))}
        if not (d(ax, ay, bx, by) == d(bx, by, cx, cy) and d(ax, ay, bx, by) + d(bx, by, cx, cy) == d(ax, ay, cx, cy)):
            pb.append(("triangle faux", p["t"]))
    else:
        v = f(*m.groups())
        if isinstance(v, tuple) and len(v) == 2 and isinstance(v[1], dict):
            v, env = v
        if v is None:
            return [("énoncé incohérent", p["t"])]
        lu = lit_reponse(p)
        if callable(v):  # expression en x : comparée en plusieurs points
            for x in (Fr(0), Fr(1), Fr(7, 3), Fr(-5)):
                if vaut(p["r"], {"x": x}) != v(x):
                    pb.append(("réponse fausse", p["r"]))
                    break
        elif lu != v:
            pb.append(("réponse fausse", f"{p['r']} au lieu de {v}"))
        if code in ("4.4", "3.3", "3.4", "3.9", "2.1", "2.10"):
            env = {"x": v if code != "3.3" else v - 1}
        if code == "2.9":
            env = {"t": v}
        if code == "4.0" or code == "4.6":
            env = {"hauteur": v}
        if code == "4.11":
            env = {"x": Fr(13, 7)}
        # la phrase finale donne la réponse
        num = p["r"] if isinstance(lu, (tuple, str)) or p["k"] in ("e", "h") else re.match(rf"^\+?–?{N[1:-1] if False else N}", p["r"].replace("+", ""))[1].lstrip("–") if p["k"] == "p" else re.match(rf"^{N}", p["r"])[1]
        if num not in p["s"]:
            pb.append(("la phrase ne donne pas la réponse", p["s"]))
        # aucun nombre de la phrase finale ne sort de nulle part
        lus = lambda t: {n(z) for z in re.findall(r"\d+(?: \d{3})*(?:,\d+)?", t)}
        connus = lus(p["t"] + " | " + p["r"] + " | " + " | ".join(x["t"] + " | " + x["c"] for x in p["e"]))
        if code == "3.2":
            connus |= {n(m[1]) / v, n(m[2]) / v}
            if not re.search(rf"avec {int(n(m[1]) / v)} roses et {int(n(m[2]) / v)} tulipes chacun", p["s"]):
                pb.append(("bouquets mal décrits", p["s"]))
        if code == "3.4" and not p["s"].startswith(f"Il fait {m[4]} °C"):
            pb.append(("mauvaise température", p["s"]))
        if code == "6.7" and not p["s"].startswith(f"{m[5]} {m[6]} coûtent"):
            pb.append(("mauvaise quantité", p["s"]))
        if lus(p["s"]) - connus:
            pb.append(("nombre inconnu dans la phrase", p["s"]))
        if code == "5.10":
            L = [[int(z) for z in x["c"].split(" ; ")] for x in p["e"]]
            a, b = int(m[1]), int(m[2])
            if L[0] != list(range(a, int(v) + 1, a)) or L[1] != list(range(b, int(v) + 1, b)) or L[2] != [int(v)]:
                pb.append(("listes fausses", str(L)))
        if code == "3.6" and (("augmente" in p["s"]) != (v > 0)):
            pb.append(("sens faux", p["s"]))
        if code == "2.3":
            u = [n(m[3]) - n(m[1]), n(m[4]) - n(m[2])]
            if (n(m[5]) - lu[0], n(m[6]) - lu[1]) != tuple(u):
                pb.append(("vecteurs différents", p["r"]))
    for x in p["e"]:
        if x["c"]:
            try:
                pb += relire(x["c"], env, code, p, m)
            except (Illisible, AssertionError) as err:
                pb.append(("illisible", x["c"], str(err)))
        # calcul glissé dans la phrase : « Il reste 45 – 25 = 20 minutes »
        for a, b in re.findall(r"(\d+(?: [+–×÷] \d+)+) = (\d+)", x["t"]):
            if vaut(a, {}) != vaut(b, {}):
                pb.append(("calcul faux dans la phrase", x["t"]))
    # les erreurs fréquentes : jamais la bonne réponse, toujours un conseil
    for z, conseil in p["x"]:
        if not conseil or not (conseil[0].isupper() or conseil[0].isdigit()) or conseil[-1] not in ".?":
            pb.append(("conseil mal écrit", conseil))
        if isinstance(z, (int, float)) and p["v"] is not None and abs(z - p["v"]) < 1e-9 or z == p["r"]:
            pb.append(("la bonne réponse est comptée comme une erreur", str(z)))
    return pb


class racine2(float):
    """longueur dont on ne garde que le carré exact"""
    def __new__(cls, c):
        o = float.__new__(cls, math.sqrt(c))
        o.c = c
        return o

    def __pow__(self, k):
        return self.c if k == 2 else float(self) ** float(k)


def main():
    D = json.load(open(sys.argv[1]))
    montre = int(sys.argv[2]) if len(sys.argv) > 2 else 3
    par, lignes = {}, 0
    for p in D:
        code = p["id"][1:].rsplit(".", 1)[0]
        lignes += sum(1 for x in p["e"] if x["c"])
        try:
            pb = controle(p)
        except Exception as x:
            pb = [("contrôle impossible", f"{type(x).__name__} : {x}")]
        par.setdefault(code, [0, []])
        par[code][0] += 1
        if pb:
            par[code][1].append((p, pb))
    mal = sum(len(v[1]) for v in par.values())
    print(f"{len(D)} problèmes, {len(par)} modèles, {lignes} lignes de calcul ; problèmes avec un défaut : {mal}")
    for code, (k, L) in par.items():
        if L:
            print(f"  {code} : {len(L)}/{k}")
            for p, pb in L[:montre]:
                print("     ", p["id"], p["t"][:110], "→", p["r"], "|", pb[:3])
    sys.exit(1 if mal else 0)


if __name__ == "__main__":
    main()
