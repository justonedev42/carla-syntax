; Sections (@project)
(section
  "@" @punctuation.special
  name: (identifier) @title)

; Keys
(pair
  key: (identifier) @property)

; Built-in functions
((function_call
  name: (identifier) @function.builtin)
  (#any-of? @function.builtin
    "absolute" "basename" "clamp" "coalesce" "contains" "debug"
    "deepmerge" "else" "endswith" "entries" "env" "extname"
    "format" "if" "important" "keys" "lower" "merge" "ref"
    "startswith" "trim" "upper" "values"))

(function_call
  name: (identifier) @function)

; Literals
(string) @string
(escape_sequence) @string.escape
(number) @number
(boolean) @boolean
(null) @constant.builtin

; Comments
(comment) @comment

; Identifiers
(identifier) @variable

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
