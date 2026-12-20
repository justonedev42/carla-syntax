/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

module.exports = grammar({
  name: "carla",

  extras: ($) => [/\s/, $.comment],

  word: ($) => $.identifier,

  conflicts: ($) => [
    [$.type, $.primary_expression],
    [$.parameter],
    [$.self_parameter, $.primary_expression],
    [$.function_declaration, $.lambda_expression],
  ],

  precedences: ($) => [
    [
      "pointer",
      "qualified_type",
      "member",
      "postfix",
      "call",
      "unary",
      "cast",
      "multiplicative",
      "additive",
      "shift",
      "bitand",
      "bitxor",
      "bitor",
      "range",
      "comparison",
      "equality",
      "logical_and",
      "logical_or",
      "assignment",
    ],
  ],

  rules: {
    source_file: ($) => repeat($._top_level_item),

    _top_level_item: ($) =>
      choice(
        $.import_statement,
        $.function_declaration,
        $.variable_declaration,
        $.using_declaration,
        $.extend_block,
        $.extern_declaration,
        $.unfold_declaration,
        $.constexpr_block,
        $.namespace_block,
        $.export_statement,
        $.concept_declaration,
        $.set_symbol_statement,
      ),

    // -- Comments --
    comment: (_) => token(seq("--", choice(/[ \t]/, "-"), /[^\n]*/)),

    // -- Import: ..@import("string"); --
    import_statement: ($) =>
      seq("..@import", "(", $.string_literal, ")", ";"),

    // -- Annotations: @_start or @uncert(type) --
    annotation: ($) =>
      seq(
        $.annotation_name,
        optional(seq("(", commaSep($.type), ")")),
      ),

    annotation_name: (_) => /@[a-zA-Z_][a-zA-Z0-9_]*/,

    // -- Using (type alias / enum) --
    using_declaration: ($) =>
      seq(
        choice("using", "ns_using"),
        field("name", $.identifier),
        "=",
        field("value", choice($.enum_definition, $.type)),
        ";",
      ),

    // -- Namespace --
    namespace_block: ($) =>
      seq(
        "namespace",
        field("name", $.identifier),
        field("body", $.block),
      ),

    // -- Export --
    export_statement: ($) =>
      seq(
        "export",
        choice($.block, $._top_level_item),
      ),

    // -- Concept --
    concept_declaration: ($) =>
      seq(
        "concept",
        field("name", $.identifier),
        field("body", $.block),
      ),

    // -- Set Symbol --
    set_symbol_statement: ($) =>
      seq(
        "set_symbol!",
        field("name", $.identifier),
        "=",
        field("value", $.expression),
        ";",
      ),

    // -- Repeat --
    repeat_statement: ($) =>
      seq(
        "repeat",
        optional(field("count", $.expression)),
        field("body", $.block),
      ),

    // -- Reg --
    reg_statement: ($) =>
      seq(
        choice("reg", "reg_ok"),
        optional($.expression),
        ";",
      ),

    enum_definition: ($) =>
      seq(
        "enum",
        "(",
        commaSep($.enum_field),
        ")",
      ),

    enum_field: ($) =>
      seq(
        field("name", $.identifier),
        optional(seq("=", field("value", $.expression))),
      ),

    // -- Extend --
    extend_block: ($) =>
      seq(
        "extend",
        field("type", $.type),
        field("body", $.block),
      ),

    // -- Extern --
    extern_declaration: ($) =>
      seq(
        "extern",
        field("return_type", $.type),
        field("name", $.identifier),
        "=",
        "fn",
        field("parameters", $.parameter_list),
        ";",
      ),

    // -- Unfold --
    unfold_declaration: ($) =>
      seq(
        "unfold",
        field("return_type", $.type),
        field("name", $.identifier),
        "=",
        "fn",
        field("parameters", $.parameter_list),
        ";",
      ),

    // -- Constexpr: constexpr(runa: ...) { ... } --
    constexpr_block: ($) =>
      seq(
        "constexpr",
        "(",
        "runa",
        ":",
        field("condition", alias(/[^)]+/, $.runa_code)),
        ")",
        field("body", $.block),
      ),

    // -- Function Declaration --
    function_declaration: ($) =>
      seq(
        choice(
          seq($.annotation, optional(field("return_type", $.type))),
          field("return_type", $.type),
        ),
        field("name", $.identifier),
        "=",
        "fn",
        field("parameters", $.parameter_list),
        field("body", choice($.block, seq("->", $.expression, ";"), ";")),
      ),

    // -- Variable Declaration --
    variable_declaration: ($) =>
      choice(
        seq(
          choice(
            seq(field("type", $.type), field("name", $.identifier)),
            seq("let", field("name", $.identifier)),
            seq("var", field("name", $.identifier)),
            seq("const", field("name", $.identifier)),
          ),
          choice("=", ":="),
          field("value", $.expression),
          ";",
        ),
        // Hopeless / uninitialized: type name;
        seq(
          field("type", $.type),
          field("name", $.identifier),
          ";",
        ),
      ),

    // -- Parameter List --
    parameter_list: ($) =>
      seq("(", commaSep(choice($.self_parameter, $.parameter)), ")"),

    self_parameter: ($) =>
      seq(optional("mut"), "self"),

    parameter: ($) =>
      seq(
        field("type", $.type),
        field("name", commaSep1($.identifier)),
      ),

    // -- Blocks & Statements --
    block: ($) => seq("{", repeat($._statement), optional($.expression), "}"),

    _statement: ($) =>
      choice(
        $.variable_declaration,
        $.function_declaration,
        $.using_declaration,
        $.extend_block,
        $.extern_declaration,
        $.constexpr_block,
        $.namespace_block,
        $.set_symbol_statement,
        $.repeat_statement,
        $.reg_statement,
        $.if_statement,
        $.while_statement,
        $.for_statement,
        $.return_statement,
        $.defer_statement,
        $.break_statement,
        $.continue_statement,
        $.syscall_statement,
        $.assignment_statement,
        $.expression_statement,
        $.direct_call_statement,
        $.empty_statement,
      ),

    empty_statement: (_) => ";",

    // direct call like: fn ref(manager, args);
    direct_call_statement: ($) =>
      seq("fn", field("function", $.expression), field("arguments", $.argument_list), ";"),

    // -- Control Flow --
    if_statement: ($) =>
      prec.right(
        seq(
          "if",
          field("condition", $._condition_clause),
          choice(
            field("consequence", $.block),
            seq(":", field("consequence", $._statement)),
          ),
          optional(seq("else", field("alternative", choice($.if_statement, $.block)))),
        ),
      ),

    _condition_clause: ($) =>
      choice(
        // Destructuring / binding condition: var/let x, y := expr; cond
        prec.dynamic(
          2,
          seq(
            choice("var", "let"),
            commaSep1(choice($.identifier, "_")),
            ":=",
            $.expression,
            ";",
            $.expression,
          ),
        ),
        prec.dynamic(1, $.expression),
      ),

    while_statement: ($) =>
      seq(
        "while",
        field("condition", $._condition_clause),
        field("body", $.block),
      ),

    for_statement: ($) =>
      choice(
        // C-style for: for var i := 0; cond; update { }
        seq(
          "for",
          optional($._for_initializer),
          ";",
          optional(field("condition", $.expression)),
          ";",
          optional(field("update", $.expression)),
          field("body", $.block),
        ),
        // For-in-range: for uint i : 0..size { }
        seq(
          "for",
          field("type", $.type),
          field("name", $.identifier),
          ":",
          field("range", $.range_expression),
          field("body", $.block),
        ),
        // For-range: for 0..48 { }
        seq(
          "for",
          field("range", $.range_expression),
          field("body", $.block),
        ),
      ),

    _for_initializer: ($) =>
      choice(
        seq(
          choice(
            seq(field("type", $.type), field("name", $.identifier)),
            seq("var", field("name", $.identifier)),
            seq("let", field("name", $.identifier)),
          ),
          choice("=", ":="),
          field("value", $.expression),
        ),
        $.expression,
      ),

    return_statement: ($) =>
      seq("return", optional(commaSep1($.expression)), ";"),

    defer_statement: ($) =>
      seq("defer", $.expression, ";"),

    break_statement: (_) => seq("break", ";"),
    continue_statement: (_) => seq("continue", ";"),

    syscall_statement: ($) =>
      seq("syscall!", $.expression, field("arguments", $.argument_list), ";"),

    assignment_statement: ($) =>
      seq(
        field("left", $.expression),
        field("operator", choice("=", "+=", "-=", "*=", "/=", "%=", "&=", "|=", "^=", "<<=", ">>=")),
        field("right", $.expression),
        ";",
      ),

    expression_statement: ($) => seq($.expression, ";"),

    // -- Expressions --
    expression: ($) =>
      choice(
        $.primary_expression,
        $.unary_expression,
        $.postfix_expression,
        $.binary_expression,
        $.cast_expression,
        $.call_expression,
        $.member_expression,
        $.index_expression,
        $.range_expression,
        $.scope_resolution,
        $.sizeof_expression,
        $.lambda_expression,
        $.runa_block,
        $.import_expression,
        $.builtin_expression,
        $.typed_block_expression,
        $.switch_expression,
        $.parenthesized_expression,
      ),

    import_expression: ($) =>
      seq("@import", "(", $.string_literal, ")"),

    builtin_expression: ($) =>
      seq(
        field("name", $.builtin_name),
        "(",
        commaSep(choice($.expression, $.type)),
        ")",
      ),

    builtin_name: (_) =>
      choice(
        "@typename",
        "@sizeof",
        "@alignof",
        "@offsetof",
        "@typeinfo",
        "@fieldinfo",
        "@note",
        "@hasnote",
        "@fieldindex",
        "@field",
        "@json",
        "@destruct",
      ),

    typed_block_expression: ($) =>
      seq(
        "{",
        field("type", $.type),
        "->",
        repeat($._statement),
        optional($.expression),
        "}",
      ),

    switch_expression: ($) =>
      seq(
        "switch",
        field("value", $.expression),
        "{",
        repeat($.switch_case),
        "}",
      ),

    switch_case: ($) =>
      choice(
        seq(
          "case",
          choice(
            seq(
              "let",
              field("name", $.identifier),
              optional(seq("where", field("guard", $.expression))),
            ),
            commaSep1($.expression),
          ),
          ":",
          field("body", choice($.block, $.expression)),
        ),
        seq(
          "default",
          ":",
          field("body", choice($.block, $.expression)),
        ),
      ),

    primary_expression: ($) =>
      choice(
        $.identifier,
        $.integer_literal,
        $.float_literal,
        $.hex_literal,
        $.octal_literal,
        $.binary_literal,
        $.string_literal,
        $.boolean_literal,
        "self",
        "nil",
        "nullptr",
        "_",
      ),

    parenthesized_expression: ($) =>
      seq("(", commaSep1($.expression), ")"),

    postfix_expression: ($) =>
      prec.left(
        "postfix",
        choice(
          seq($.expression, "++"),
          seq($.expression, "--"),
          seq(field("operand", $.expression), ".", "*"),
        ),
      ),

    unary_expression: ($) =>
      prec.right(
        "unary",
        choice(
          seq(choice("-", "!", "~"), $.expression),
          seq("&", $.expression),
        ),
      ),

    binary_expression: ($) =>
      choice(
        ...[
          ["+", "additive"],
          ["-", "additive"],
          ["*", "multiplicative"],
          ["/", "multiplicative"],
          ["//", "multiplicative"],
          ["%", "multiplicative"],
          ["==", "equality"],
          ["!=", "equality"],
          ["<", "comparison"],
          [">", "comparison"],
          ["<=", "comparison"],
          [">=", "comparison"],
          ["&&", "logical_and"],
          ["and", "logical_and"],
          ["||", "logical_or"],
          ["or", "logical_or"],
          ["&", "bitand"],
          ["|", "bitor"],
          ["^", "bitxor"],
          ["<<", "shift"],
          [">>", "shift"],
        ].map(([op, p]) =>
          prec.left(
            p,
            seq(
              field("left", $.expression),
              field("operator", op),
              field("right", $.expression),
            ),
          ),
        ),
      ),

    cast_expression: ($) =>
      prec.left("cast", seq(field("value", $.expression), "as", field("type", $.type))),

    range_expression: ($) =>
      prec.left(
        "range",
        seq(
          field("start", $.expression),
          choice("..", "..="),
          field("end", $.expression),
        ),
      ),

    call_expression: ($) =>
      prec(
        "call",
        seq(
          field("function", $.expression),
          field("arguments", $.argument_list),
        ),
      ),

    argument_list: ($) =>
      seq("(", commaSep($.expression), ")"),

    member_expression: ($) =>
      prec.left(
        "member",
        seq(
          field("object", $.expression),
          ".",
          field("member", $.identifier),
        ),
      ),

    index_expression: ($) =>
      prec(
        "call",
        seq(
          field("object", $.expression),
          "[",
          field("index", $.expression),
          "]",
        ),
      ),

    scope_resolution: ($) =>
      prec(
        "call",
        seq("::", field("name", $.identifier)),
      ),

    sizeof_expression: ($) =>
      seq("sizeof", "(", $.type, ")"),

    lambda_expression: ($) =>
      prec.right(
        seq(
          "fn",
          field("parameters", $.parameter_list),
          field("body", choice($.block, seq("->", $.expression))),
        ),
      ),

    runa_block: ($) =>
      seq("runa", ":", "(", alias(/[^)]*/, $.runa_code), ")"),

    // -- Types --
    type: ($) =>
      choice(
        $.primitive_type,
        $.builtin_type,
        $.identifier,
        $.pointer_type,
        $.array_type,
        $.tuple_type,
        $.qualified_type,
      ),

    builtin_type: ($) =>
      seq(
        field("name", "@typeof"),
        "(",
        commaSep(choice($.expression, $.type)),
        ")",
      ),

    primitive_type: (_) =>
      choice(
        "void",
        "int",
        "uint",
        "byte",
        "char",
        "bool",
        "word",
        "iword",
        "uword",
        "int8",
        "int16",
        "int32",
        "int64",
        "uint8",
        "uint16",
        "uint32",
        "uint64",
        "generic_ptr",
        "fn_ref",
      ),

    pointer_type: ($) => prec.left("pointer", seq($.type, "*")),

    array_type: ($) => prec(10, seq($.type, "[", $.integer_literal, "]")),

    tuple_member: ($) =>
      seq(
        field("type", $.type),
        optional(field("note", $.note_literal)),
      ),

    tuple_type: ($) =>
      seq("|", choice("_", commaSep1($.tuple_member)), "|"),

    qualified_type: ($) =>
      prec.left("qualified_type", seq($.type, ".", field("member", $.identifier))),

    // -- Literals --
    integer_literal: (_) => /\d+/,
    float_literal: (_) => /\d+\.\d+|\.\d+/,
    hex_literal: (_) => /0x[0-9a-fA-F]+/,
    octal_literal: (_) => /0o[0-7]+/,
    binary_literal: (_) => /0[bB][01_]+/,
    string_literal: (_) => /"([^"\\]|\\.)*"/,
    note_literal: (_) => /`[^\n`]*`/,
    boolean_literal: (_) => choice("true", "false"),

    // -- Identifiers --
    identifier: (_) => /[a-zA-Z_][a-zA-Z0-9_]*/,
  },
});

function commaSep(rule) {
  return optional(commaSep1(rule));
}

function commaSep1(rule) {
  return seq(rule, repeat(seq(",", rule)));
}
