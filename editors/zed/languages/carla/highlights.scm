; ====================================================================
; Carla Syntax Highlighting Query for Zed
; ====================================================================

; Keywords
[
  "as"
  "break"
  "case"
  "concept"
  "const"
  "constexpr"
  "continue"
  "default"
  "defer"
  "else"
  "export"
  "extend"
  "extern"
  "fn"
  "for"
  "if"
  "let"
  "mut"
  "namespace"
  "ns_using"
  "reg"
  "reg_ok"
  "repeat"
  "return"
  "switch"
  "unfold"
  "using"
  "var"
  "where"
  "while"
] @keyword

; Special keywords & operators
[
  "syscall!"
  "set_symbol!"
  "sizeof"
  "runa"
] @keyword.special

; Control flow
[
  "if"
  "else"
  "while"
  "for"
  "repeat"
  "switch"
  "case"
  "default"
  "return"
  "break"
  "continue"
] @keyword.control

; Types
(primitive_type) @type.builtin

(qualified_type
  member: (identifier) @type)

(type
  (identifier) @type)

(extend_block
  type: (type) @type)

(using_declaration
  name: (identifier) @type.definition)

(namespace_block
  name: (identifier) @namespace)

(concept_declaration
  name: (identifier) @type.definition)

; Annotations / Decorators
(annotation_name) @attribute

; Import
"..@import" @keyword.import
"@import" @keyword.import

; Builtins (type reflection)
(builtin_expression
  name: (_) @function.builtin)

(builtin_type
  "@typeof" @function.builtin)

; Functions
(function_declaration
  name: (identifier) @function)

(extern_declaration
  name: (identifier) @function)

(unfold_declaration
  name: (identifier) @function)

(call_expression
  function: (expression (primary_expression (identifier) @function.call)))

(call_expression
  function: (expression
    (member_expression
      member: (identifier) @function.method)))

(member_expression
  member: (identifier) @property)

(direct_call_statement
  function: (expression) @function)

; Parameters & Variables
(parameter
  name: (identifier) @variable.parameter)

(self_parameter) @variable.builtin

"self" @variable.builtin

(variable_declaration
  name: (identifier) @variable)

(enum_field
  name: (identifier) @constant)

(scope_resolution
  name: (identifier) @constant)

; Literals
(string_literal) @string
(note_literal) @string.special
(integer_literal) @number
(float_literal) @number.float
(hex_literal) @number
(octal_literal) @number
(binary_literal) @number
(boolean_literal) @boolean

[
  "nil"
  "nullptr"
] @constant.builtin

"_" @variable

; Comments
(comment) @comment

; Operators
[
  "+"
  "-"
  "*"
  "/"
  "//"
  "%"
  "=="
  "!="
  "<"
  ">"
  "<="
  ">="
  "&&"
  "||"
  "and"
  "or"
  "&"
  "|"
  "^"
  "~"
  "<<"
  ">>"
  "="
  ":="
  "+="
  "-="
  "*="
  "/="
  "%="
  "&="
  "|="
  "^="
  "<<="
  ">>="
  "++"
  "--"
  "->"
  "::"
  ".."
  "..="
] @operator

; Punctuation
[
  "("
  ")"
  "["
  "]"
  "{"
  "}"
] @punctuation.bracket

[
  ";"
  ","
  ":"
  "."
] @punctuation.delimiter
