(architecture_decl
  "architecture" @context
  arch: (identifier) @name) @item

(rule_decl
  "rule" @context
  name: (identifier) @name) @item

(target_block
  target: (target_path) @name) @item

(runner_decl
  "runner" @context
  type: (identifier) @name) @item
