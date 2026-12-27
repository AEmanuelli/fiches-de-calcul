/* Les erreurs fréquentes, reconnues à leur résultat.
   Beaucoup viennent du test de positionnement de 2nde : le ministère y compte les mauvaises réponses et dit d'où elles viennent
   (DEPP, document de travail n° 2025-E15, janvier 2026). Le pourcentage est noté à côté de chaque règle.
   Un conseil reste vrai même si l'élève est arrivé là autrement : il dit la règle, pas ce que l'élève a pensé. */
(() => {
  const U = 1.37, V = -0.61; /* les deux valeurs de x où l'on compare deux expressions, les mêmes que dans la page */
  const n = (s) => +String(s).replace("–", "-").replace(",", "."),
    A = (x) => String(+(+x).toFixed(6)).replace("-", "–").replace(".", ","),
    P = (x) => (x < 0 ? "(" + A(x) + ")" : A(x)),
    f = (a, b) => (a < 0 !== b < 0 && a ? "–" : "") + `{${A(Math.abs(a))}/${A(Math.abs(b))}}`,
    abs = Math.abs,
    pgcd = (a, b) => (b ? pgcd(b, a % b) : abs(a)),
    med = (L) => { const S = L.slice().sort((x, y) => x - y), k = S.length; return k % 2 ? S[(k - 1) / 2] : (S[k / 2 - 1] + S[k / 2]) / 2; };

  /* t : l'énoncé en texte simple ; v : la réponse de l'élève, pour les deux valeurs de x ; num : le calculateur de la page */
  function trouve(t, v, num) {
    const m = (r) => r.exec(t),
      eq = (x, y) => (x === 0 || y === 0 ? abs(x - y) < 1e-9 : abs(x - y) <= 1e-6 * Math.max(abs(x), abs(y))),
      est = (s) => { const z = typeof s === "number" ? [s, s] : num(s); return !!z && isFinite(z[0]) && isFinite(z[1]) && eq(z[0], v[0]) && eq(z[1], v[1]); },
      lin = (s) => { const z = num(s); if (!z) return null; const a = +((z[0] - z[1]) / (U - V)).toFixed(9); return [a, +(z[0] - U * a).toFixed(9)]; };
    let r;

    /* ---- fractions ---- */
    if ((r = m(/^(–?\d+)\/(\d+) ([+–]) \(?(–?\d+)\/(\d+)\)? =$/))) {
      const p = n(r[1]), q = n(r[2]), s = r[3] === "+" ? 1 : -1, u = n(r[4]), w = n(r[5]), N = p + s * u, D = (q * w) / pgcd(q, w);
      if (q === w) return est(N / (2 * q)) && N ? "On n'ajoute pas les dénominateurs : la taille des parts ne change pas." : "";
      /* 23,3 % : numérateurs entre eux, dénominateurs entre eux */
      if (s < 0 && N && (est(N / (q - w)) || est(abs(N) / abs(q - w)))) return "On ne soustrait pas les dénominateurs. Mets d'abord les deux fractions au même dénominateur.";
      if (N && est(N / (q + w))) return "On n'ajoute pas les dénominateurs. Mets d'abord les deux fractions au même dénominateur.";
      /* 5,9 % : le bon dénominateur, mais les anciens numérateurs */
      if (N && (est(N / D) || est(N / (q * w)))) { const [a, b] = D !== q ? [p, q] : [u, w]; return `Quand le dénominateur change, le numérateur change aussi : ${f(a, b)} = ${f((a * D) / b, D)}.`; }
      return "";
    }
    if ((r = m(/^(–?\d+) ([+–]) \(?(–?\d+)\/(\d+)\)? =$/))) {
      const e = n(r[1]), s = r[2] === "+" ? 1 : -1, p = n(r[3]), q = n(r[4]);
      return est((e + s * p) / q) ? `Un entier s'écrit aussi en fraction : ${A(e)} = ${f(e * q, q)}.` : "";
    }
    if ((r = m(/^(–?\d+)\/(\d+) ([+–]) \(?(–?\d+)\)? =$/))) {
      const p = n(r[1]), q = n(r[2]), s = r[3] === "+" ? 1 : -1, e = n(r[4]);
      return est((p + s * e) / q) ? `Un entier s'écrit aussi en fraction : ${A(e)} = ${f(e * q, q)}.` : "";
    }
    if ((r = m(/^(–?\d+)\/(\d+) ([×÷]) \(?(–?\d+)\/(\d+)\)? =$/))) {
      const p = n(r[1]), q = n(r[2]), u = n(r[4]), w = n(r[5]);
      if (r[3] === "×") {
        if (est((p * w) / (q * u))) return "Pour multiplier, on ne croise pas : les numérateurs entre eux, les dénominateurs entre eux."; /* 7,6 % */
        if (est(p * u)) return `Pour multiplier, pas besoin du même dénominateur. Les dénominateurs se multiplient aussi : ${q} × ${w}.`; /* 6,3 % */
        return "";
      }
      if (est((p * u) / (q * w))) return `Diviser par ${f(u, w)}, c'est multiplier par ${f(w, u)}.`;
      if (est((q * u) / (p * w))) return "C'est la deuxième fraction qu'on retourne, pas la première.";
      return "";
    }

    /* ---- puissances ---- */
    if ((r = m(/^(\d+)\^(–?\d+) =$/))) {
      const b = n(r[1]), k = n(r[2]), j = abs(k), G = Math.pow(b, j);
      if (b < 2 || !j || (k > 0 && j < 2)) return "";
      if (k < 0) {
        const juste = `${b}^{–${j}}, c'est 1 ÷ ${b}${j > 1 ? `^{${j}}` : ""}`;
        if (est(-G)) return `Un exposant négatif ne donne pas un nombre négatif : ${juste}.`; /* 4,2 % */
        if (est(G)) return `L'exposant est négatif : ${juste}.`;
        if (j > 1 && (est(j / G) || est(-b * j) || est(b * j))) return `L'exposant ne multiplie pas : ${juste}.`; /* 16,4 % et 5,4 % */
        return "";
      }
      return est(b * j) && b * j !== G ? `${b}^{${j}}, c'est ${j > 5 ? `${j} facteurs ${b}` : Array(j).fill(b).join(" × ")}, pas ${b} × ${j}.` : "";
    }
    if ((r = m(/^(\d+|x)\^(–?\d+) ([×÷]) \1\^(–?\d+) =$/))) {
      const b = r[1], i = n(r[2]), k = n(r[4]), fois = r[3] === "×", bon = fois ? i + k : i - k,
        c = (e, x) => e !== bon && Number.isInteger(e) && est(`${x || b}^{${A(e)}}`);
      if (b !== "x" && n(b) > 1 && [bon, i * k].some((e) => e && est(`${n(b) * n(b)}^{${A(e)}}`))) return `La base ne change pas : c'est toujours ${b}.`; /* 14,5 % et 9,9 % */
      if (fois) return c(i * k) ? "On ajoute les exposants, on ne les multiplie pas." : c(i - k) ? "C'est une multiplication : on ajoute les exposants." : ""; /* 18,2 % */
      return c(i + k) ? "Pour diviser, on soustrait les exposants." : c(k - i) ? `On fait ${P(i)} – ${P(k)}, dans cet ordre.` : k && c(i / k) ? "On soustrait les exposants, on ne les divise pas." : "";
    }
    if ((r = m(/^\((\d+|x)\^(–?\d+)\)\^(–?\d+) =$/))) {
      const i = n(r[2]), k = n(r[3]);
      return i + k !== i * k && est(`${r[1]}^{${A(i + k)}}`) ? "Une puissance de puissance : on multiplie les exposants." : "";
    }

    /* ---- calcul littéral ---- */
    if ((r = m(/^(?:développer|Développer(?: et réduire)? :) (–?\d*)\((–?\d*x?) ([+–]) (\d*x?)\)( [+–] \d*x)?(?: :)?$/))) {
      const k = r[1] === "–" ? "–1" : r[1], [, , u, s, w] = r, R = r[5] || "", co = (z) => n(z.replace("x", "") === "" ? "1" : z.replace("x", "") === "–" ? "–1" : z.replace("x", "")), d = s === "+" ? 1 : -1;
      if (est(`${k}(${u}) ${s} ${w}${R}`)) return r[1] === "–" ? "Le signe – change les deux termes de la parenthèse, pas seulement le premier." : `Le ${r[1]} multiplie les deux termes de la parenthèse, pas seulement le premier.`; /* 20,3 % */
      if (est(`${k}(${u}) ${s === "+" ? "–" : "+"} (${k})(${w})${R}`)) return `Regarde les signes : ${P(n(k))} × ${/x/.test(w) ? "(" + (d < 0 ? "–" : "") + w + ")" : P(d * n(w))} = ${/x/.test(w) ? A(n(k) * d * co(w)).replace(/^(–?)1$/, "$1") + "x" : A(n(k) * d * n(w))}.`;
      if (est(`${k}(${A(co(u) + d * co(w))}x)${R}`)) return `${u} ${s} ${w} ne se réduit pas : on n'ajoute pas les x et les nombres.`; /* 3,7 % */
      return "";
    }
    if ((r = m(/^(?:réduire|Réduire :) (–?\d*)x × \(?(–?\d*)x\)?(?: :)?$/))) {
      const c = (z) => (z === "" ? 1 : z === "–" ? -1 : n(z)), a = c(r[1]), b = c(r[2]);
      return est(`${A(a * b)}x`) ? "x × x, c'est x²." : est(`${A(a + b)}x`) || est(`${A(a + b)}x^{2}`) ? "C'est une multiplication : on multiplie les nombres, et x × x = x²." : "";
    }
    if ((r = m(/^(?:réduire|Réduire :) ([–\dx+ ]+?)(?: :)?$/))) {
      const L = lin(r[1]); if (!L) return "";
      if (L[1] && L[0] && (est(`${A(L[0] + L[1])}x`) || est(L[0] + L[1]))) return "On n'ajoute pas les x et les nombres : ce sont deux familles."; /* 8,2 % */
      return L[0] && est(`${A(L[0])}x^{2}${L[1] ? (L[1] < 0 ? " – " : " + ") + A(abs(L[1])) : ""}`) ? "On compte les x : x + x, c'est 2x, pas x²." : "";
    }
    if ((r = m(/^(\d+)x ([+–]) (\d+) pour x = (\d+) :$/))) {
      const a = n(r[1]), d = (r[2] === "+" ? 1 : -1) * n(r[3]), x = n(r[4]);
      return est(n(r[1] + r[4]) + d) || (a + x !== a * x && est(a + x + d)) || (x * x !== a * x && est(x * x + d)) ? `${a}x, c'est ${a} × x : ici, ${a} × ${x} = ${a * x}.` : ""; /* 1,3 %, 3,9 % et 4,5 % */
    }

    /* ---- équations ---- */
    if ((r = m(/^Résoudre : (.+) = (.+)$/)) && !/[²<>≤≥]|\^/.test(t)) {
      const par = /(–?\d*)\((–?\d*x?) ([+–]) (–?\d*x?)\)/, sol = (g, d) => { const x = lin(g), y = lin(d); return x && y && abs(x[0] - y[0]) > 1e-9 ? (y[1] - x[1]) / (x[0] - y[0]) : null; };
      if (par.test(t)) {
        const moitie = (z) => z.replace(par, (_, k, u, s, w) => `${k === "–" ? "–1" : k || 1}(${u}) ${s} ${w}`), e = sol(moitie(r[1]), moitie(r[2])), b = sol(r[1], r[2]);
        if (e !== null && (b === null || !eq(e, b)) && est(e)) return `Le ${par.exec(t)[1]} multiplie les deux termes de la parenthèse, pas seulement le premier.`;
      }
      const L = lin(r[1]), R = lin(r[2]); if (!L || !R) return "";
      const oter = (B) => (B > 0 ? `Pour enlever « + ${A(B)} », on soustrait ${A(B)} des deux côtés.` : `Pour enlever « – ${A(-B)} », on ajoute ${A(-B)} des deux côtés.`);
      if (!L[0] !== !R[0]) {
        const [a, B, C] = R[0] ? [R[0], R[1], L[1]] : [L[0], L[1], R[1]], q = /x\/(\d+)/.exec(t), X = a === -1 ? "–x" : A(a) + "x", d = +(C - B).toFixed(9);
        if (B && est((C + B) / a)) return oter(B);
        if (q) { const N = +q[1]; return est(d / N) && d ? `x est divisé par ${N} : on multiplie les deux côtés par ${N}.` : est(d) && d ? `C'est x ÷ ${N} qui vaut ${A(d)}. Il reste à multiplier par ${N}.` : ""; }
        if (abs(a) !== 1) {
          if (d && est(d)) return `C'est ${X} qui vaut ${A(d)}. Il reste à diviser par ${A(a)}.`;
          if (est(d - a) || est(d + a)) return `${X}, c'est ${A(a)} × x. Pour trouver x, on divise par ${A(a)}.`; /* 17,9 % */
          if (d && est(d * a)) return `${X}, c'est ${A(a)} × x : on divise par ${A(a)}, on ne multiplie pas.`; /* 13,4 % */
        }
        if (a < 0 && d && est(-d / a)) return `On divise par ${A(a)}, avec son signe.`; /* 20,5 % */
        return "";
      }
      const a = +(L[0] - R[0]).toFixed(9), d = +(R[1] - L[1]).toFixed(9), aX = (z) => (abs(z) === 1 ? "" : A(abs(z))) + "x"; if (abs(a) < 1e-9) return "";
      if (abs(L[0] + R[0]) > 1e-9 && d && est(d / (L[0] + R[0]))) return R[0] > 0 ? `Pour enlever « ${aX(R[0])} » à droite, on soustrait ${aX(R[0])} des deux côtés.` : `Pour enlever « – ${aX(R[0])} » à droite, on ajoute ${aX(R[0])} des deux côtés.`;
      if (L[1] && est((R[1] + L[1]) / a)) return oter(L[1]);
      return d && abs(a) !== 1 && est(d) ? `C'est ${a === -1 ? "–x" : A(a) + "x"} qui vaut ${A(d)}. Il reste à diviser par ${A(a)}.` : "";
    }

    /* ---- pourcentages ---- */
    if ((r = m(/^CM\(([+–])(\d+(?:,\d+)?) %\) =$/))) {
      const h = r[1] === "+", p = n(r[2]) / 100, s = h ? 1 : -1;
      if (est(p)) return h ? `${A(p)}, c'est la hausse seule. On garde aussi le nombre de départ : 1 + ${A(p)}.` : `${A(p)}, c'est la part enlevée. Il reste 1 – ${A(p)}.`; /* 40,7 % : x + 0,03 */
      if (p < 0.1 && est(1 + s * 10 * p)) return `${r[2]} %, c'est ${A(p)}, pas ${A(10 * p)}.`; /* 12,7 % */
      if (est(1 - s * p)) return h ? "Une hausse : le nombre cherché est plus grand que 1." : "Une baisse : le nombre cherché est plus petit que 1.";
      return est(100 * p) || est(1 + s * 100 * p) ? `${r[2]} %, c'est ${r[2]} ÷ 100 = ${A(p)}. On ${h ? "l'ajoute à 1" : "l'enlève à 1"}.` : ""; /* 13,8 % : x + 3 */
    }
    if ((r = m(/^(\d+)(?:, c'est (\d+) % de quel nombre \?| = (\d+) % de)$/))) {
      const x = n(r[1]), p = n(r[2] || r[3]);
      return p !== 100 && est((x * p) / 100) ? `${A(x)} est déjà le résultat. On cherche le nombre de départ : il est plus ${p < 100 ? "grand" : "petit"}.` : "";
    }

    /* ---- proportionnalité, Thalès ---- */
    if ((r = m(/^(\d+) (kg|g|L|cahiers?|stylos?|[a-zéèê]+) co[uû]t(?:e|ent) ([\d,]+) € ; (\d+) \2s? :$/))) {
      const a = n(r[1]), p = n(r[3]), b = n(r[4]), u = r[2] === "cahiers" ? "un seul cahier" : /^(kg|L|g)$/.test(r[2]) ? "1 " + r[2] : "un seul";
      if (a === b) return "";
      if (est(p + b - a) || est(p - b + a)) return `On n'ajoute pas, on multiplie. Cherche d'abord le prix de ${u}.`; /* 6,6 % */
      return a > 1 && est(p / a) ? `C'est le prix de ${u}. Il en faut ${b}.` : a > 1 && est((p * a) / b) ? `Cherche d'abord le prix de ${u} : ${A(p)} ÷ ${a}.` : ""; /* 11,5 % */
    }
    if ((r = m(/^\(MN\) \/\/ \(BC\), \w+ = ([\d,]+), \w+ = ([\d,]+), \w+ = ([\d,]+) : (\w+) =$/))) {
      const [x, y, z] = [n(r[1]), n(r[2]), n(r[3])];
      if (x !== y && (est(z + y - x) || est(z + x - y))) return "On n'ajoute pas la même longueur : on multiplie par le même nombre."; /* 30,7 % */
      return "";
    }

    /* ---- moyenne, médiane, étendue ---- */
    if ((r = m(/^(moyenne|médiane|étendue) de ([\d ;,–]+) =$/))) {
      const L = r[2].split(" ; ").map(n), S = L.slice().sort((x, y) => x - y), k = L.length, som = L.reduce((x, y) => x + y, 0), M = med(L);
      if (r[1] === "moyenne") return est(som) ? "C'est la somme. Il reste à diviser par le nombre de valeurs." : !eq(M, som / k) && est(M) ? "Ça, c'est la médiane, la valeur du milieu. Pour la moyenne : on ajoute tout, puis on divise par le nombre de valeurs." : est((S[0] + S[k - 1]) / 2) ? "Toutes les valeurs comptent, pas seulement la plus petite et la plus grande." : ""; /* 9,2 % et 6,4 % */
      if (r[1] === "étendue") return est(S[k - 1]) && S[0] ? "C'est la plus grande valeur. Il reste à enlever la plus petite." : "";
      const i = (k - 1) / 2, brut = k % 2 ? L[i] : (L[k / 2 - 1] + L[k / 2]) / 2;
      if (est(brut)) return "As-tu rangé les valeurs du plus petit au plus grand ?";
      if (k % 2 === 0 && S[k / 2 - 1] !== S[k / 2] && (est(S[k / 2 - 1]) || est(S[k / 2]))) return `Il y a deux valeurs au milieu : ${A(S[k / 2 - 1])} et ${A(S[k / 2])}. La médiane est juste entre les deux.`;
      return est(som / k) ? "Ça, c'est la moyenne. La médiane est au milieu, une fois les valeurs rangées." : "";
    }

    /* ---- Pythagore ---- */
    if ((r = m(/^(\w)(\w)(\w) rectangle en (\w), (\w\w) = ([\d,]+), (\w\w) = ([\d,]+) : (\w\w) =$/))) {
      const a = n(r[6]), b = n(r[8]), hyp = !r[9].includes(r[4]), c2 = hyp ? a * a + b * b : abs(a * a - b * b);
      if (hyp && est(Math.sqrt(abs(a * a - b * b)))) return `${r[9]} est l'hypoténuse, le plus grand côté : on ajoute les carrés.`;
      if (!hyp && est(Math.sqrt(a * a + b * b))) return `${r[5].includes(r[4]) ? r[7] : r[5]} est déjà l'hypoténuse : pour un autre côté, on soustrait les carrés.`;
      if (c2 !== 1 && est(c2)) return `C'est ${r[9]}². Il reste à prendre la racine carrée.`;
      return hyp && est(a + b) ? "Les longueurs ne s'ajoutent pas. Ce sont les carrés qui s'ajoutent." : !hyp && est(abs(a - b)) ? "Les longueurs ne se soustraient pas. Ce sont les carrés qui se soustraient." : "";
    }

    /* ---- nombres négatifs ---- */
    if ((r = m(/^(–?[\d,]+) ([+–]) \((–[\d,]+)\) =$/))) {
      const a = n(r[1]), b = n(r[3]);
      if (r[2] === "–") return est(a + b) ? `Enlever ${A(b)}, c'est ajouter ${A(-b)}.` : "";
      return est(a - b) ? `Ajouter ${A(b)}, c'est enlever ${A(-b)}.` : "";
    }
    if ((r = m(/^–([\d,]+) \+ ([\d,]+) =$/))) return est(-(n(r[1]) + n(r[2]))) || est(n(r[1]) + n(r[2])) ? `On part de –${r[1]} et on avance de ${r[2]} : on se rapproche de zéro.` : "";

    /* ---- priorités ---- */
    if ((r = m(/^\((\d+) ([+–]) (\d+)\)² =$/))) { const a = n(r[1]), b = n(r[3]); return b && a && est(r[2] === "+" ? a * a + b * b : a * a - b * b) ? "D'abord la parenthèse, ensuite le carré." : ""; }
    return "";
  }

  /* Féliciter avec un vrai chiffre. Le même test compte ceux qui se trompent, sans ceux qui n'ont pas répondu :
     –2x = 3 : 51,8 % (p. 17) ; x augmenté de 3 % : 67,2 % (p. 22) ; 10³ × 10⁵ : 42,6 % (p. 18) ; 4/5 – 1/3 : 34,1 % (p. 19).
     Une question du site n'est retenue que si elle demande la même chose, ou plus. On dit d'abord ce que l'élève sait faire :
     se comparer seulement aux autres peut baisser la motivation (Corpus, Ogle et Love-Geiger, 2006). */
  function bravo(t) {
    let r;
    if (/^Résoudre : [^()²]+$/.test(t) && (t.match(/x/g) || []).length === 1 && (r = /–\s?(\d+)x(?!\/)/.exec(t)) && +r[1] > 1)
      return { k: "neg", sait: "Tu sais diviser par un nombre négatif.", part: 51.8, qui: "plus de la moitié des élèves s'y trompent" };
    if ((r = /^CM\(\+(\d+(?:,\d+)?) %\) =$/.exec(t)) && n(r[1]) < 10)
      return { k: "hausse", sait: `Tu sais qu'augmenter de ${r[1]} %, c'est multiplier par ${A(1 + n(r[1]) / 100)}.`, part: 67.2, qui: "deux élèves sur trois s'y trompent" };
    if ((r = /^10\^(–?\d+) × 10\^(–?\d+) =$/.exec(t)) && abs(n(r[1])) > 1 && abs(n(r[2])) > 1)
      return { k: "dix", sait: "Tu sais multiplier deux puissances de 10.", part: 42.6, qui: "quatre élèves sur dix s'y trompent" };
    if ((r = /^(\d+)\/(\d+) – (\d+)\/(\d+) =$/.exec(t)) && +r[2] % +r[4] && +r[4] % +r[2])
      return { k: "frac", sait: "Tu sais soustraire deux fractions qui n'ont pas le même dénominateur.", part: 34.1, qui: "un élève sur trois s'y trompe" };
    return null;
  }
  window.Erreurs = { trouve, bravo };
})();
