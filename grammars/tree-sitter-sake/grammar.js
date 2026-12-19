module.exports = grammar({
  name: 'sake',

  extras: $ => [
    /\s/,
    $.comment,
  ],

  rules: {
    source_file: $ => repeat($._statement),

    _statement: $ => choice(
      $.architecture_decl,
      $.rule_decl,
      $.target_block,
      $.amends_decl,
      $.when_statement,
      $.command_call,
      $.break_statement,
    ),

    // amends "path/to/Sake"
    amends_decl: $ => seq(
      'amends',
      field('path', $.string)
    ),

    // break
    break_statement: _ => 'break',

    // architecture x86_64
    architecture_decl: $ => seq(
      'architecture',
      field('arch', $.identifier)
    ),

    // rule package { ... }
    rule_decl: $ => seq(
      'rule',
      field('name', $.identifier),
      $.block
    ),

    // [override] x86_64::linux { ... }
    target_block: $ => seq(
      optional('override'),
      field('target', $.target_path),
      $.block
    ),

    target_path: $ => sep1($.identifier, '::'),

    block: $ => seq(
      '{',
      repeat($._block_item),
      '}'
    ),

    _block_item: $ => choice(
      $.dependencies_block,
      $.runner_decl,
      $.command_call,
      $.shell_command,
      $.when_statement,
      $.dependency_entry,
      $.amends_decl,
      $.target_block,
      $.break_statement,
    ),

    // dependencies { as => package }
    dependencies_block: $ => seq(
      'dependencies',
      '{',
      repeat(choice(
        $.dependency_entry,
        $.when_statement,
      )),
      '}'
    ),

    dependency_entry: $ => seq(
      field('tool', choice($.identifier, $.string)),
      '=>',
      field('kind', $.identifier)
    ),

    // runner binary { ... }
    runner_decl: $ => seq(
      'runner',
      field('type', $.identifier),
      $.block
    ),

    // when $os -eq "x86_64-linux" { ... }
    when_statement: $ => seq(
      'when',
      field('condition', $._expression),
      field('body', $.block)
    ),

    _expression: $ => choice(
      $.binary_expression,
      $.unary_expression,
      $._primary_expression,
    ),

    _primary_expression: $ => choice(
      $.variable,
      $.string,
      $.identifier,
      $.parenthesized_expression,
    ),

    parenthesized_expression: $ => seq('(', $._expression, ')'),

    unary_expression: $ => prec(3, seq(
      field('operator', choice('!', 'not')),
      field('argument', $._expression)
    )),

    binary_expression: $ => {
      const table = [
        [1, choice('&&', '||', 'and', 'or')],
        [2, choice(
          '-eq', '-ne', '-lt', '-le', '-gt', '-ge',
          '==', '!=', '<=', '>=', '<', '>'
        )],
      ];

      return choice(...table.map(([precedence, operator]) =>
        prec.left(precedence, seq(
          field('left', $._expression),
          field('operator', operator),
          field('right', $._expression),
        ))
      ));
    },

    variable: $ => seq('$', $.identifier),

    // die "..." "..." ou log "..."
    command_call: $ => prec.right(seq(
      field('command', choice('die', 'log')),
      repeat1($.string)
    )),

    // `as {file} -o {object}`
    shell_command: $ => seq(
      '`',
      repeat(choice(
        $.interpolation,
        /[^`{]+/
      )),
      '`'
    ),

    // "..." com suporte a escapes e interpolações
    string: $ => seq(
      '"',
      repeat(choice(
        $.interpolation,
        $.escape_sequence,
        /[^"\\{]+/
      )),
      '"'
    ),

    // {@}, {file}, {object}, {bin}
    interpolation: $ => seq(
      '{',
      choice('@', $.identifier),
      '}'
    ),

    escape_sequence: $ => /\\./,

    identifier: $ => /[a-zA-Z_][a-zA-Z0-9_]*/,

    comment: $ => token(seq('//', /.*/)),
  }
});

function sep1(rule, separator) {
  return seq(rule, repeat(seq(separator, rule)));
}
