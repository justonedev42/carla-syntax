module.exports = grammar({
  name: 'eva',

  extras: $ => [
    /\s/,
    $.comment,
  ],

  rules: {
    source_file: $ => repeat(choice(
      $.section,
      $.pair,
    )),

    // @project
    section: $ => seq(
      '@',
      field('name', $.identifier),
    ),

    // name: "value" or [expr]: "value"
    pair: $ => seq(
      field('key', choice($.identifier, $.computed_key)),
      ':',
      field('value', $._value),
    ),

    computed_key: $ => seq(
      '[',
      $._value,
      ']',
    ),

    _value: $ => choice(
      $.map,
      $.list,
      $.function_call,
      $.string,
      $.number,
      $.boolean,
      $.null,
      $.identifier,
    ),

    map: $ => seq(
      '{',
      repeat(seq($.pair, optional(','))),
      '}',
    ),

    list: $ => seq(
      '[',
      optional(seq(
        $._value,
        repeat(seq(',', $._value)),
        optional(','),
      )),
      ']',
    ),

    function_call: $ => seq(
      field('name', $.identifier),
      '(',
      optional(seq(
        $._value,
        repeat(seq(',', $._value)),
        optional(','),
      )),
      ')',
    ),

    string: $ => seq(
      '"',
      repeat(choice(
        $.escape_sequence,
        /[^"\\]+/,
      )),
      '"',
    ),

    escape_sequence: _ => /\\./,

    number: _ => /-?\d+(\.\d+)?/,

    boolean: _ => choice('true', 'false'),

    null: _ => 'null',

    identifier: _ => /[a-zA-Z_][a-zA-Z0-9_-]*/,

    comment: _ => token(seq("'", /[^\n]*/)),
  }
});
