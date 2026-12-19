# carla-syntax

Projeto unificado de syntax highlighting, folding, outlines e indentação para a linguagem **Carla** e seu ecossistema, preparado para múltiplos editores de código.

## Estrutura

```text
carla-syntax/
├── grammars/                  # Gramáticas tree-sitter (fonte da verdade)
│   ├── tree-sitter-carla/     # Linguagem Carla (.crl)
│   └── tree-sitter-sake/      # Sake build files (Samar)
├── editors/                   # Extensões por editor
│   └── zed/                   # Extensão unificada para o Zed
└── scripts/
    └── build.sh               # Gera parsers, roda testes e sincroniza queries
```

## Build e Testes

```bash
./scripts/build.sh
```

O script executa `tree-sitter generate` e `tree-sitter test` em cada gramática de `grammars/` e copia as queries (`*.scm`) para `editors/zed/languages/<lang>/`.

## Como adicionar novas linguagens do ecossistema

1. Crie `grammars/tree-sitter-<lang>/` com `grammar.js`, `package.json`, `tree-sitter.json`, `queries/` e `test/corpus/`.
2. Adicione `<lang>` ao array `GRAMMARS` em `scripts/build.sh`.
3. Registre a gramática e os arquivos de linguagem em cada editor dentro de `editors/`.

## Como adicionar novos editores

Crie uma nova pasta em `editors/<editor>/` (ex.: `editors/vscode/`, `editors/neovim/`, `editors/helix/`) consumindo as gramáticas e queries compartilhadas em `grammars/`.
