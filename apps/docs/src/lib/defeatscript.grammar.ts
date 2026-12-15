import type { LanguageRegistration } from "shiki";

export const defeatscript = {
  name: "defeatscript",
  scopeName: "source.defeatscript",
  patterns: [
    {
      include: "#code",
    },
  ],
  repository: {
    code: {
      patterns: [
        {
          include: "#comment",
        },
        {
          include: "#escape",
        },
        {
          include: "#call",
        },
        {
          include: "#punctuation",
        },
      ],
    },
    comment: {
      begin: "\\$c\\[",
      end: "\\]",
      name: "comment.block.defeatscript",
      patterns: [
        {
          include: "#escape",
        },
        {
          include: "#nested",
        },
      ],
    },
    nested: {
      begin: "\\[",
      end: "\\]",
      patterns: [
        {
          include: "#escape",
        },
        {
          include: "#nested",
        },
      ],
    },
    escape: {
      match: "\\\\.",
      name: "constant.character.escape.defeatscript",
    },
    call: {
      match:
        "(\\$[!#]{0,2}[A-Za-z_][A-Za-z0-9_]*)((?:\\.[A-Za-z_][A-Za-z0-9_]*)*)",
      captures: {
        "1": {
          name: "entity.name.function.defeatscript",
        },
        "2": {
          name: "variable.other.property.defeatscript",
        },
      },
    },
    punctuation: {
      patterns: [
        {
          match: "[\\[\\]]",
          name: "punctuation.section.brackets.defeatscript",
        },
        {
          match: ";",
          name: "punctuation.separator.arguments.defeatscript",
        },
      ],
    },
  },
  aliases: ["ds"],
} as LanguageRegistration;

export const defeatscriptInjection = {
  name: "defeatscript-injection",
  scopeName: "defeatscript.injection",
  injectionSelector: "L:source -comment -string -meta.embedded.defeatscript",
  patterns: [
    {
      include: "#template",
    },
    {
      include: "#double",
    },
    {
      include: "#single",
    },
  ],
  repository: {
    template: {
      begin: "\\b(code)\\s*(:)\\s*(`)",
      end: "`",
      beginCaptures: {
        "1": {
          name: "meta.object-literal.key",
        },
        "2": {
          name: "punctuation.separator.key-value",
        },
        "3": {
          name: "string.template punctuation.definition.string.template.begin",
        },
      },
      endCaptures: {
        "0": {
          name: "string.template punctuation.definition.string.template.end",
        },
      },
      contentName: "meta.embedded.defeatscript",
      patterns: [
        {
          include: "source.defeatscript",
        },
      ],
    },
    double: {
      begin: '\\b(code)\\s*(:)\\s*(")',
      end: '"|$',
      beginCaptures: {
        "1": {
          name: "meta.object-literal.key",
        },
        "2": {
          name: "punctuation.separator.key-value",
        },
        "3": {
          name: "string.quoted.double punctuation.definition.string.begin",
        },
      },
      endCaptures: {
        "0": {
          name: "string.quoted.double punctuation.definition.string.end",
        },
      },
      contentName: "meta.embedded.defeatscript",
      patterns: [
        {
          include: "source.defeatscript",
        },
      ],
    },
    single: {
      begin: "\\b(code)\\s*(:)\\s*(')",
      end: "'|$",
      beginCaptures: {
        "1": {
          name: "meta.object-literal.key",
        },
        "2": {
          name: "punctuation.separator.key-value",
        },
        "3": {
          name: "string.quoted.single punctuation.definition.string.begin",
        },
      },
      endCaptures: {
        "0": {
          name: "string.quoted.single punctuation.definition.string.end",
        },
      },
      contentName: "meta.embedded.defeatscript",
      patterns: [
        {
          include: "source.defeatscript",
        },
      ],
    },
  },
  injectTo: ["source.ts", "source.js", "source.tsx", "source.js.jsx"],
} as LanguageRegistration;

export const defeatscriptLangs = [defeatscript, defeatscriptInjection];
