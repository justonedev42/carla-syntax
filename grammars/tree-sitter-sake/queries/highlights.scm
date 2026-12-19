; Keywords estruturais
[
  "architecture"
  "rule"
  "dependencies"
  "runner"
  "when"
  "amends"
  "override"
] @keyword

(break_statement) @keyword

; Funções built-in (die, log)
(command_call
  command: _ @function.builtin)

; Identificadores de arquitetura, regras e runners
(architecture_decl
  arch: (identifier) @constant)

(rule_decl
  name: (identifier) @type)

(runner_decl
  type: (identifier) @type)

; Namespaces de target (ex: x86_64::linux)
(target_path
  (identifier) @namespace)

; Mapeamentos de dependência (ex: as => package ou "avr-gcc" => package)
(dependency_entry
  tool: (identifier) @property
  kind: (identifier) @type)

(dependency_entry
  tool: (string) @property
  kind: (identifier) @type)

; Variáveis
(variable) @variable

; Strings, comandos shell e interpolações
(string) @string
(shell_command) @string.special
(escape_sequence) @string.escape

(interpolation
  "{" @punctuation.special
  "}" @punctuation.special) @embedded

(interpolation
  (identifier) @variable)

; Operadores e pontuação
(binary_expression
  operator: _ @operator)

(unary_expression
  operator: _ @operator)

[
  "=>"
  "::"
  "-eq"
  "-ne"
  "-lt"
  "-le"
  "-gt"
  "-ge"
  "=="
  "!="
  "<="
  ">="
  "<"
  ">"
  "&&"
  "||"
  "!"
  "and"
  "or"
  "not"
] @operator

[
  "{"
  "}"
  "("
  ")"
] @punctuation.bracket

(comment) @comment
