/**
 * Highlighter mínimo e sem dependências para os formatos que o SiteScope gera
 * (CSS, JS de config e JSON). Como a saída é controlada por nós, um tokenizador
 * por regex sticky cobre bem os casos — sem puxar Shiki/Prism pro bundle.
 */

export type HlLanguage = "css" | "js" | "json";

export type TokenType =
  | "comment"
  | "string"
  | "number"
  | "color"
  | "property"
  | "keyword"
  | "punctuation"
  | "plain";

export interface Token {
  type: TokenType;
  value: string;
}

interface Rule {
  type: TokenType;
  re: RegExp;
}

// Todas as regex usam a flag sticky (y) para casar exatamente na posição atual.
const RULES: Record<HlLanguage, Rule[]> = {
  css: [
    { type: "comment", re: /\/\*[\s\S]*?\*\//y },
    { type: "string", re: /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/y },
    { type: "keyword", re: /@[a-zA-Z-]+|:root\b/y },
    { type: "property", re: /--[\w-]+/y },
    { type: "color", re: /#[0-9a-fA-F]{3,8}\b/y },
    { type: "number", re: /\b\d+(?:\.\d+)?(?:px|rem|em|%)?\b/y },
    { type: "punctuation", re: /[{}():;,]/y },
  ],
  js: [
    { type: "comment", re: /\/\*[\s\S]*?\*\/|\/\/[^\n]*/y },
    { type: "string", re: /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/y },
    { type: "keyword", re: /\b(?:export|default|import|const|type)\b/y },
    { type: "property", re: /[A-Za-z_$][\w$]*(?=\s*:)/y },
    { type: "number", re: /\b\d+(?:\.\d+)?\b/y },
    { type: "punctuation", re: /[{}()[\]:;,]/y },
  ],
  json: [
    { type: "property", re: /"(?:[^"\\]|\\.)*"(?=\s*:)/y },
    { type: "string", re: /"(?:[^"\\]|\\.)*"/y },
    { type: "keyword", re: /\b(?:true|false|null)\b/y },
    { type: "number", re: /-?\d+(?:\.\d+)?/y },
    { type: "punctuation", re: /[{}[\]:,]/y },
  ],
};

/** Divide o código em tokens tipados; tokens "plain" adjacentes são fundidos. */
export function tokenize(code: string, language: HlLanguage): Token[] {
  const rules = RULES[language];
  const tokens: Token[] = [];
  let i = 0;

  const pushPlain = (ch: string) => {
    const last = tokens[tokens.length - 1];
    if (last && last.type === "plain") last.value += ch;
    else tokens.push({ type: "plain", value: ch });
  };

  outer: while (i < code.length) {
    for (const rule of rules) {
      rule.re.lastIndex = i;
      const m = rule.re.exec(code);
      if (m && m[0].length > 0) {
        tokens.push({ type: rule.type, value: m[0] });
        i += m[0].length;
        continue outer;
      }
    }
    pushPlain(code[i]);
    i++;
  }

  return tokens;
}
