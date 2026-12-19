; ====================================================================
; Carla Syntax Highlighting Query for Zed
; ====================================================================

; Keywords
[
  "as"
  "break"
  "const"
  "constexpr"
  "continue"
  "defer"
  "else"
  "extend"
  "extern"
  "fn"
  "for"
  "if"
  "let"
  "mut"
  "return"
  "unfold"
  "using"
  "var"
  "while"
] @keyword

; Special keywords & operators
[
  "syscall!"
  "sizeof"
  "runa"
] @keyword.special

; Control flow
[
  "if"
  "else"
  "while"
  "for"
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

; Annotations / Decorators
(annotation_name) @attribute

; Import
"..@import" @keyword.import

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
(integer_literal) @number
(float_literal) @number.float
(hex_literal) @number
(octal_literal) @number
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
