// Les réponses en expression mathématique (chapitres/README.md, « Les expressions »).
// Une expression se lit en arbre, qu'elle vienne du clavier de maths (LaTeX) ou
// qu'elle soit tapée (« x^2+7x+12 », « x²+7x+12 »), puis se compare :
// - `=` : même écriture, à l'ordre près des termes d'une somme et des facteurs d'un produit ;
// - `~` : même valeur, quelle que soit l'écriture.

export type Expr =
  | { type: 'num'; value: number }
  | { type: 'var'; name: string }
  | { type: 'add'; terms: Expr[] }
  | { type: 'mul'; factors: Expr[] }
  | { type: 'neg'; arg: Expr }
  | { type: 'pow'; base: Expr; exp: Expr }
  | { type: 'sqrt'; arg: Expr }
  | { type: 'abs'; arg: Expr }
  | { type: 'frac'; num: Expr; den: Expr }
  | { type: 'div'; left: Expr; right: Expr }
  // une équation : « 4x+7=17 »
  | { type: 'eq'; left: Expr; right: Expr };

type Token =
  | { t: 'num'; value: number }
  | { t: 'var'; name: string }
  | { t: 'op'; op: '+' | '-' | '*' | '/' | '^' }
  | { t: 'open' }
  | { t: 'close' }
  | { t: 'sqrt' }
  | { t: 'frac' }
  // « | » ouvre ou ferme une valeur absolue ; \lvert et \rvert disent lequel
  | { t: 'bar' }
  | { t: 'absopen' }
  | { t: 'absclose' }
  | { t: 'eq' };

const SUPERSCRIPTS: Record<string, string> = {
  '⁰': '0',
  '¹': '1',
  '²': '2',
  '³': '3',
  '⁴': '4',
  '⁵': '5',
  '⁶': '6',
  '⁷': '7',
  '⁸': '8',
  '⁹': '9',
  '⁺': '+',
  '⁻': '-',
  '⁽': '(',
  '⁾': ')',
};

// Un exposant écrit en caractères (« 3² », « 10⁻³ ») : une puissance, comme « 10^{-3} »
const superscript = (run: string) => {
  const exp = [...run].map((c) => SUPERSCRIPTS[c]).join('');
  return /^\d$/.test(exp) ? `^${exp}` : `^{${exp}}`;
};

// Le LaTeX du clavier et le texte tapé, ramenés à une même écriture
const normalize = (input: string) =>
  input
    .replace(/\\left|\\right/g, '')
    // les espaces d'abord : « \, » n'est pas une virgule, ni « \: » une division
    .replace(/\\[,;:! ]|\\quad|\s/g, '')
    .replace(/\\(?:d|t)?frac/g, '\\frac')
    .replace(/\\(?:times|cdot)|[×·*]/g, '*')
    .replace(/\\div|÷|:/g, '/')
    .replace(/[−–—]/g, '-')
    .replace(/\{,\}|,/g, '.')
    .replace(/√/g, '\\sqrt')
    .replace(/\\infty/g, '∞')
    .replace(/[⁰¹²³⁴-⁹⁺⁻⁽⁾]+/g, superscript)
    .replace(/\\mathrm\{([^}]*)\}/g, '$1');

// Les lettres grecques des formules (ρ = m / V, λ, Δ…) : des variables, comme x ; π
// reste une constante
const GREEK: Record<string, string> = {
  alpha: 'α',
  beta: 'β',
  gamma: 'γ',
  delta: 'δ',
  epsilon: 'ε',
  varepsilon: 'ε',
  theta: 'θ',
  lambda: 'λ',
  mu: 'μ',
  nu: 'ν',
  rho: 'ρ',
  sigma: 'σ',
  tau: 'τ',
  phi: 'φ',
  varphi: 'φ',
  omega: 'ω',
  Delta: 'Δ',
  Theta: 'Θ',
  Phi: 'Φ',
  Omega: 'Ω',
};

// le nom le plus long d'abord : « varepsilon » avant « epsilon »
const GREEK_NAMES = Object.keys(GREEK).toSorted((a, b) => b.length - a.length);

const tokenize = (input: string): Token[] | null => {
  const s = normalize(input);
  const tokens: Token[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    // une lettre grecque en LaTeX ; les espaces sont déjà retirés : « \DeltaT »
    const greek = GREEK_NAMES.find((name) => s.startsWith(`\\${name}`, i));
    const number = /^\d+(?:\.\d+)?/.exec(s.slice(i));
    const bar = /^(?:\\lvert|\\rvert|\\vert|\\mid|\|)/.exec(s.slice(i));
    if (number) {
      tokens.push({ t: 'num', value: Number(number[0]) });
      i += number[0].length;
    } else if (c === '∞') {
      tokens.push({ t: 'num', value: Infinity });
      i++;
    } else if (bar) {
      const side = bar[0] === '\\lvert' ? 'absopen' : bar[0] === '\\rvert' ? 'absclose' : 'bar';
      tokens.push({ t: side });
      i += bar[0].length;
    } else if (s.startsWith('\\sqrt', i)) {
      tokens.push({ t: 'sqrt' });
      i += 5;
    } else if (s.startsWith('\\pi', i) || c === 'π') {
      // π est une constante : il se lit comme une lettre, mais vaut 3,14…
      tokens.push({ t: 'var', name: 'π' });
      i += c === 'π' ? 1 : 3;
    } else if (greek) {
      tokens.push({ t: 'var', name: GREEK[greek] });
      i += greek.length + 1;
    } else if (/[α-ωΑ-Ω]/.test(c)) {
      tokens.push({ t: 'var', name: c });
      i++;
    } else if (s.startsWith('\\frac', i)) {
      tokens.push({ t: 'frac' });
      i += 5;
    } else if (/[a-zA-Z]/.test(c)) {
      // une grandeur indicée est une variable à part : I_1, I_{1}, et I1 tapé en majuscule
      const index =
        /^_(?:\{([A-Za-z0-9]+)\}|([A-Za-z0-9]))/.exec(s.slice(i + 1)) ??
        (/[A-Z]/.test(c) ? /^()(\d+)/.exec(s.slice(i + 1)) : null);
      if (index) {
        tokens.push({ t: 'var', name: `${c}_${index[1] || index[2]}` });
        i += 1 + index[0].length;
      } else {
        tokens.push({ t: 'var', name: c });
        i++;
      }
    } else if ('+-*/^'.includes(c)) {
      tokens.push({ t: 'op', op: c as '+' | '-' | '*' | '/' | '^' });
      i++;
    } else if (c === '=') {
      tokens.push({ t: 'eq' });
      i++;
    } else if ('({['.includes(c)) {
      tokens.push({ t: 'open' });
      i++;
    } else if (')}]'.includes(c)) {
      tokens.push({ t: 'close' });
      i++;
    } else {
      // une commande inconnue (\placeholder…) ou un caractère hors du programme
      return null;
    }
  }
  return tokens;
};

class Parser {
  private i = 0;
  // dans une valeur absolue, « | » la ferme au lieu d'en ouvrir une autre
  private absDepth = 0;

  constructor(private readonly tokens: Token[]) {}

  parse(): Expr | null {
    const left = this.sum();
    if (left && this.peek()?.t === 'eq') {
      this.i++;
      const right = this.sum();
      return right && this.i === this.tokens.length ? { type: 'eq', left, right } : null;
    }
    return left && this.i === this.tokens.length ? left : null;
  }

  private peek() {
    return this.tokens[this.i];
  }

  private isOp(op: string) {
    const t = this.peek();
    return t?.t === 'op' && t.op === op;
  }

  private sum(): Expr | null {
    const terms: Expr[] = [];
    let first = true;
    while (first || this.isOp('+') || this.isOp('-')) {
      let negative = false;
      if (this.isOp('+') || this.isOp('-')) {
        negative = this.isOp('-');
        this.i++;
      } else if (!first) {
        break;
      }
      const term = this.product();
      if (!term) {
        return null;
      }
      terms.push(negative ? { type: 'neg', arg: term } : term);
      first = false;
    }
    return terms.length === 1 ? terms[0] : { type: 'add', terms };
  }

  // Les facteurs d'un produit : écrits (× ou ÷) ou sous-entendus (3x, 2(x+1))
  private product(): Expr | null {
    let left = this.power();
    if (!left) {
      return null;
    }
    const factors: Expr[] = [left];
    for (;;) {
      if (this.isOp('*')) {
        this.i++;
        const next = this.power();
        if (!next) {
          return null;
        }
        factors.push(next);
      } else if (this.isOp('/')) {
        this.i++;
        const right = this.power();
        if (!right) {
          return null;
        }
        left = factors.length === 1 ? factors[0] : { type: 'mul', factors: [...factors] };
        factors.length = 0;
        factors.push({ type: 'div', left, right });
      } else if (this.startsFactor()) {
        const next = this.power();
        if (!next) {
          return null;
        }
        factors.push(next);
      } else {
        break;
      }
    }
    return factors.length === 1 ? factors[0] : { type: 'mul', factors };
  }

  private startsFactor() {
    const t = this.peek();
    return (
      !!t &&
      (t.t === 'num' ||
        t.t === 'var' ||
        t.t === 'open' ||
        t.t === 'sqrt' ||
        t.t === 'frac' ||
        t.t === 'absopen' ||
        (t.t === 'bar' && this.absDepth === 0))
    );
  }

  private power(): Expr | null {
    const base = this.atom();
    if (!base) {
      return null;
    }
    if (this.isOp('^')) {
      this.i++;
      const exp = this.isOp('-') ? this.negativeAtom() : this.atom();
      return exp && { type: 'pow', base, exp };
    }
    return base;
  }

  // 10^{-3} : l'exposant négatif s'écrit sans parenthèses
  private negativeAtom(): Expr | null {
    this.i++;
    const arg = this.atom();
    return arg && { type: 'neg', arg };
  }

  private group(): Expr | null {
    if (this.peek()?.t !== 'open') {
      return null;
    }
    this.i++;
    const inner = this.sum();
    if (!inner || this.peek()?.t !== 'close') {
      return null;
    }
    this.i++;
    return inner;
  }

  private absolute(): Expr | null {
    this.i++;
    this.absDepth++;
    const arg = this.sum();
    this.absDepth--;
    const close = this.peek()?.t;
    if (!arg || (close !== 'bar' && close !== 'absclose')) {
      return null;
    }
    this.i++;
    return { type: 'abs', arg };
  }

  private atom(): Expr | null {
    const t = this.peek();
    if (!t) {
      return null;
    }
    if (t.t === 'num') {
      this.i++;
      return { type: 'num', value: t.value };
    }
    if (t.t === 'var') {
      this.i++;
      return { type: 'var', name: t.name };
    }
    if (t.t === 'open') {
      return this.group();
    }
    if (t.t === 'bar' || t.t === 'absopen') {
      return this.absolute();
    }
    if (t.t === 'sqrt') {
      this.i++;
      const arg = this.peek()?.t === 'open' ? this.group() : this.atom();
      return arg && { type: 'sqrt', arg };
    }
    if (t.t === 'frac') {
      this.i++;
      const num = this.group();
      const den = num && this.group();
      return num && den ? { type: 'frac', num, den } : null;
    }
    // un signe en tête de facteur : −3 dans 2×(−3)
    if (t.t === 'op' && t.op === '-') {
      this.i++;
      const arg = this.power();
      return arg && { type: 'neg', arg };
    }
    return null;
  }
}

export const parseExpression = (input: string): Expr | null => {
  const tokens = tokenize(input);
  return tokens && tokens.length > 0 ? new Parser(tokens).parse() : null;
};

// --- Même écriture, à l'ordre près ---------------------------------------------

// Les sommes et produits aplatis, le signe porté par le premier facteur
const canonical = (e: Expr): Expr => {
  switch (e.type) {
    case 'num':
    case 'var':
      return e;
    case 'neg': {
      const arg = canonical(e.arg);
      if (arg.type === 'num') {
        return { type: 'num', value: -arg.value };
      }
      if (arg.type === 'mul') {
        const [head, ...rest] = arg.factors;
        if (head.type === 'num') {
          return { type: 'mul', factors: [{ type: 'num', value: -head.value }, ...rest] };
        }
        return { type: 'mul', factors: [{ type: 'num', value: -1 }, ...arg.factors] };
      }
      return { type: 'mul', factors: [{ type: 'num', value: -1 }, arg] };
    }
    case 'add':
      return {
        type: 'add',
        terms: e.terms.map(canonical).flatMap((t) => (t.type === 'add' ? t.terms : [t])),
      };
    case 'mul': {
      const factors = e.factors.map(canonical).flatMap((f) => (f.type === 'mul' ? f.factors : [f]));
      // −1 × x s'écrit −x : le signe rejoint le nombre qui suit, s'il y en a un
      const numbers = factors.filter((f) => f.type === 'num');
      if (numbers.length === 2 && numbers[0].type === 'num' && numbers[0].value === -1) {
        const other = numbers[1] as { type: 'num'; value: number };
        return {
          type: 'mul',
          factors: factors
            .filter((f) => f !== numbers[0])
            .map((f) => (f === other ? { type: 'num', value: -other.value } : f)),
        };
      }
      return { type: 'mul', factors };
    }
    case 'pow':
      return { type: 'pow', base: canonical(e.base), exp: canonical(e.exp) };
    case 'sqrt':
      return { type: 'sqrt', arg: canonical(e.arg) };
    case 'abs':
      return { type: 'abs', arg: canonical(e.arg) };
    case 'frac':
      return { type: 'frac', num: canonical(e.num), den: canonical(e.den) };
    case 'div':
      return { type: 'div', left: canonical(e.left), right: canonical(e.right) };
    case 'eq':
      return { type: 'eq', left: canonical(e.left), right: canonical(e.right) };
  }
};

// Une clé qui ne dépend pas de l'ordre des termes ni des facteurs
const keyOf = (e: Expr): string => {
  switch (e.type) {
    case 'num':
      return `n${Number(e.value.toPrecision(12))}`;
    case 'var':
      return `v${e.name}`;
    case 'neg':
      return `-(${keyOf(e.arg)})`;
    case 'add':
      return `+(${e.terms.map(keyOf).toSorted().join(',')})`;
    case 'mul':
      return `*(${e.factors.map(keyOf).toSorted().join(',')})`;
    case 'pow':
      return `^(${keyOf(e.base)},${keyOf(e.exp)})`;
    case 'sqrt':
      return `r(${keyOf(e.arg)})`;
    case 'abs':
      return `a(${keyOf(e.arg)})`;
    case 'frac':
    case 'div':
      return `/(${keyOf(e.type === 'frac' ? e.num : e.left)},${keyOf(e.type === 'frac' ? e.den : e.right)})`;
    // les deux membres d'une équation s'échangent
    case 'eq':
      return `=(${[keyOf(e.left), keyOf(e.right)].toSorted().join(',')})`;
  }
};

export const sameForm = (a: Expr, b: Expr) => keyOf(canonical(a)) === keyOf(canonical(b));

// --- Même valeur ---------------------------------------------------------------

const variables = (e: Expr, found = new Set<string>()): Set<string> => {
  switch (e.type) {
    case 'var':
      if (e.name !== 'π') {
        found.add(e.name);
      }
      break;
    case 'neg':
    case 'sqrt':
    case 'abs':
      variables(e.arg, found);
      break;
    case 'add':
      e.terms.forEach((t) => variables(t, found));
      break;
    case 'mul':
      e.factors.forEach((f) => variables(f, found));
      break;
    case 'pow':
      variables(e.base, found);
      variables(e.exp, found);
      break;
    case 'frac':
      variables(e.num, found);
      variables(e.den, found);
      break;
    case 'div':
    case 'eq':
      variables(e.left, found);
      variables(e.right, found);
      break;
  }
  return found;
};

// Une expression sans lettre (π compte comme un nombre)
export const isNumeric = (e: Expr) => e.type !== 'eq' && variables(e).size === 0;

const evaluate = (e: Expr, values: Record<string, number>): number => {
  switch (e.type) {
    case 'num':
      return e.value;
    case 'var':
      return e.name === 'π' ? Math.PI : values[e.name];
    case 'neg':
      return -evaluate(e.arg, values);
    case 'add':
      return e.terms.reduce((sum, t) => sum + evaluate(t, values), 0);
    case 'mul':
      return e.factors.reduce((product, f) => product * evaluate(f, values), 1);
    case 'pow':
      return evaluate(e.base, values) ** evaluate(e.exp, values);
    case 'sqrt':
      return Math.sqrt(evaluate(e.arg, values));
    case 'abs':
      return Math.abs(evaluate(e.arg, values));
    case 'frac':
      return evaluate(e.num, values) / evaluate(e.den, values);
    case 'div':
      return evaluate(e.left, values) / evaluate(e.right, values);
    case 'eq':
      return evaluate(e.left, values) - evaluate(e.right, values);
  }
};

// Des valeurs fixes, peu « rondes » : deux expressions différentes n'y coïncident pas par hasard
const SAMPLES = [1.37, -2.41, 3.83, 0.59, -0.73, 5.11];

export const sameValue = (a: Expr, b: Expr): boolean => {
  // deux équations : les mêmes, ou l'une est l'autre aux membres échangés
  if (a.type === 'eq' || b.type === 'eq') {
    if (a.type !== 'eq' || b.type !== 'eq') {
      return false;
    }
    return sameDifference(a, b) || sameDifference(a, { type: 'eq', left: b.right, right: b.left });
  }
  return sameDifference(a, b);
};

const sameDifference = (a: Expr, b: Expr) => {
  const names = [...new Set([...variables(a), ...variables(b)])];
  let compared = 0;
  for (let i = 0; i < SAMPLES.length; i++) {
    const values = Object.fromEntries(
      names.map((name, k) => [name, SAMPLES[(i + k * 2) % SAMPLES.length]]),
    );
    const x = evaluate(a, values);
    const y = evaluate(b, values);
    // −∞ vaut −∞ ; une valeur hors du domaine ne compare rien
    if (x !== y && (!Number.isFinite(x) || !Number.isFinite(y))) {
      continue;
    }
    if (x !== y && Math.abs(x - y) > 1e-9 * Math.max(1, Math.abs(x), Math.abs(y))) {
      return false;
    }
    compared++;
    if (names.length === 0) {
      break;
    }
  }
  return compared > 0;
};

// Une réponse attendue en expression : « $x^2+7x+12$ », sans les $
export const asMath = (expected: string) => {
  const m = /^\$(.+)\$$/s.exec(expected.trim());
  return m ? m[1] : null;
};

// La réponse correspond-elle à l'expression attendue ? null : la réponse ne se lit pas
export const matchesExpression = (
  value: string,
  expected: string,
  mode: 'form' | 'value',
): boolean | null => {
  const want = parseExpression(expected);
  const given = parseExpression(value);
  if (!want) {
    throw new Error(`expression attendue illisible : ${expected}`);
  }
  if (!given) {
    return null;
  }
  return mode === 'form' ? sameForm(given, want) : sameValue(given, want);
};
