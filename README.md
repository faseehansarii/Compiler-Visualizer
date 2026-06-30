# Compiler Visualizer

A browser-based compiler I built while studying my semester course (Compiler Construction). You write code in a custom language called MiniLang, hit Run, and it shows you exactly what happened at every stage of a compiler, tokens, parse tree, AST, and the final result.

Not a wrapper around some library. The lexer, parser, and evaluator are all hand-written from scratch.

## Live Demo

https://compiler-visualizer-playground.vercel.app/

---

## How It Works

### Lexer
Takes the raw source string and walks through it character by character. At each position it looks at the current character, decides what type of token it starts, consumes it, and emits the token. Handles multi-digit numbers, multi-character keywords, skips whitespace, throws on anything unexpected. Same thing GCC does in its first pass, just simpler.

---

### Parser
The lexer hands you a flat list of tokens, no structure, no precedence, just stuff in a line. The parser's whole job is turning that flat list into a tree that encodes the correct order of operations. Built it with recursive descent, using this grammar:
```
Expression → Term ((PLUS | MINUS) Term)*
Term       → Factor ((MULTIPLY | DIVIDE) Factor)*
Factor     → NUMBER | IDENTIFIER | LPAREN Expression RPAREN
```

Expression handles + and - (lowest priority), Term handles * and / (medium), Factor handles numbers, identifiers, and parentheses (highest). That's literally how operator precedence works under the hood.

---

### Evaluator
Gets the tree from the parser and walks it recursively. Every node is either a leaf (just return its value) or a branch (evaluate both children, apply the operator, return the result). Variables are stored in a shared object that gets passed through every recursive call.

---

## What MiniLang supports

```js
// Arithmetic
5 + 3 * 2
(10 + 2) / 3

// Variables
let x = 5 + 3;
let y = x;

// Print
print(x);
print(x + 5);

// If / Else
if (x) { print(x); } else { print(0); }

// Comparisons
if (x > 5) { print(x); } else { print(0); }

// Multiple statements in blocks
let a = 5;
let b = 2;
if (a > b) { let c = a + b; print(c); } else { print(0); }
```

---

## Visualizer Tabs

| Tab | What it shows |
|---|---|
| Tokens | Every token the lexer produced with its type and value |
| Parse Tree | Full parse tree as a text hierarchy |
| AST | Interactive D3 tree of the abstract syntax tree |
| Errors | Lexical and syntax errors |
| Output | Final evaluated result |

---

## Tech Stack

- HTML + CSS for UI
- Bootstrap 5 for base components
- Vanilla JS — no frameworks
- D3.js for the AST tree visualization

---


Built as part of CS606 — Compiler Construction. Wanted to actually understand how a compiler works instead of just reading about lexers and parsers in a textbook, so I built one.
