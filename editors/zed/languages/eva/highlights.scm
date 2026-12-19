; Fallback identifier (must come before more specific captures)
(identifier) @variable

; Sections (@project, @target, @precompiler)
(section
  "@" @attribute
  name: (identifier) @attribute)

; Keys
(pair
  key: (identifier) @property)

; Functions (specific built-ins override @function)
(function_call
  name: (identifier) @function)

((function_call
  name: (identifier) @function.builtin)
  (#any-of? @function.builtin
    "absolute" "basename" "clamp" "coalesce" "contains" "debug"
    "deepmerge" "else" "endswith" "entries" "env" "extname"
    "format" "if" "important" "keys" "lower" "merge" "ref"
    "startswith" "trim" "upper" "values"))

; Literals
(string) @string
(escape_sequence) @string.escape
(number) @number
(boolean) @boolean
(null) @constant.builtin

; Comments
(comment) @comment

; Punctuation
[
  "{"
  "}"
  "["
  "]"
  "("
  ")"
] @punctuation.bracket

[
  ":"
  ","
] @punctuation.delimiter
