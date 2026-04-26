import globals from 'globals';
import pluginJs from '@eslint/js';
import tseslint from 'typescript-eslint';


export default [
  {files: ['**/*.{ts}','src/**/*.ts']},
  {languageOptions: { globals: globals.browser }},
  pluginJs.configs.recommended,
  ...tseslint.configs.recommended,
  {
    // config with just ignores is the replacement for `.eslintignore`
    ignores: [
      '**/eslint.config.mjs',
      '**/node_modules/**',
      '**/dist/**',
      '**/dest/**'
    ],
  },
  {
    languageOptions: {
      globals: {
        process: true,
        module: true
      }
    },
    rules: {
        '@typescript-eslint/adjacent-overload-signatures': 'error',
        '@typescript-eslint/array-type': [
            'error',
            {
                'default': 'array'
            }
        ],
        '@typescript-eslint/consistent-type-assertions': 'error',
        '@typescript-eslint/explicit-function-return-type': [
            'error',
            {
                'allowExpressions': false,
                'allowTypedFunctionExpressions': true,
                'allowHigherOrderFunctions': false,
                'allowDirectConstAssertionInArrowFunctions': true,
                'allowConciseArrowFunctionExpressionsStartingWithVoid': true
            }
        ],
        '@typescript-eslint/explicit-member-accessibility': [
            'error',
            {
                'accessibility': 'no-public'
            }
        ],
        '@typescript-eslint/explicit-module-boundary-types': [
            'error',
            {
                'allowArgumentsExplicitlyTypedAsAny': true,
                'allowDirectConstAssertionInArrowFunctions': true,
                'allowHigherOrderFunctions': false,
                'allowTypedFunctionExpressions': false
            }
        ],
        '@typescript-eslint/member-ordering': 'off',
        '@typescript-eslint/naming-convention': [
            'error',
            {
                'selector': 'variable',
                'format': [
                    'camelCase',
                    'UPPER_CASE',
                    'PascalCase'
                ],
                'leadingUnderscore': 'allow',
                'trailingUnderscore': 'forbid'
            }
        ],
        '@typescript-eslint/no-dynamic-delete': 'error',
        '@typescript-eslint/no-empty-interface': 'error',
        '@typescript-eslint/no-explicit-any': 'error',
        //"@typescript-eslint/no-floating-promises": "error",
        '@typescript-eslint/no-misused-new': 'error',
        '@typescript-eslint/no-namespace': 'error',
        '@typescript-eslint/no-non-null-assertion': 'error',
        '@typescript-eslint/no-require-imports': 'off',
        '@typescript-eslint/no-shadow': [
            'error',
            {
                'hoist': 'never'
            }
        ],
        //"@typescript-eslint/no-unnecessary-type-assertion": "error",
        '@typescript-eslint/prefer-for-of': 'error',
        '@typescript-eslint/prefer-function-type': 'error',
        '@typescript-eslint/prefer-namespace-keyword': 'error',
        //"@typescript-eslint/prefer-readonly": "error",
        //"@typescript-eslint/promise-function-async": "error",
        '@/quotes': [
            'error',
            'single',
            {
                'avoidEscape': true
            }
        ],
        //"@typescript-eslint/require-await": "error",
        //"@typescript-eslint/restrict-plus-operands": "error",
        '@typescript-eslint/typedef': [
            'error',
            {
                'propertyDeclaration': true
            }
        ],
        //"@typescript-eslint/unbound-method": "error",
        //"@typescript-eslint/unified-signatures": "error",
        'complexity': [
            'error',
            {
                'max': 30
            }
        ],
        'constructor-super': 'error',
        'curly': [
            'error',
            'multi-line'
        ],
        'eqeqeq': [
            'error',
            'smart'
        ],
        'guard-for-in': 'error',
        'id-denylist': [
            'error',
            'any',
            'Number',
            'number',
            'String',
            'string',
            'Boolean',
            'boolean',
            'Undefined',
            'undefined'
        ],
        'id-match': 'error',
        //"import/no-default-export": "error",
        //"import/no-deprecated": "error",
        //"import/no-extraneous-dependencies": [
        //    "error",
        //    {
        //        "devDependencies": false
        //    }
        //],
        //"import/no-unassigned-import": "error",
        //"import/order": "off",
        'new-parens': 'error',
        'no-cond-assign': 'error',
        // 'no-console': [
        //     'warn',
        //     {
        //         'allow': [
        //             'warn',
        //             'dir',
        //             'timeLog',
        //             'assert',
        //             'clear',
        //             'count',
        //             'countReset',
        //             'group',
        //             'groupEnd',
        //             'table',
        //             'dirxml',
        //             'error',
        //             'groupCollapsed',
        //             'Console',
        //             'profile',
        //             'profileEnd',
        //             'timeStamp',
        //             'context'
        //         ]
        //     }
        // ],
        'no-duplicate-imports': 'off',
        'no-eval': 'error',
        'no-invalid-this': 'error',
        '@typescript-eslint/no-magic-numbers': [
            'error',
            {
                'ignoreEnums': true,
                'ignoreArrayIndexes': true,
                'ignore': [
                    -1,
                    0,
                    1,
                    2,
                    4,
                    8,
                    50,
                    100,
                    200,
                    400,
                    401,
                    403,
                    500
                ]
            }
        ],
        'no-new-func': 'error',
        'no-new-wrappers': 'error',
        'no-null/no-null': 'off',
        'no-param-reassign': 'error',
        'no-plusplus': 'error',
        'no-redeclare': 'error',
        'no-restricted-imports': [
            'error',
            'underscore'
        ],
        'no-return-await': 'error',
        'no-shadow': 'off',
        'no-throw-literal': 'error',
        'no-underscore-dangle': 'off',
        'no-useless-constructor': 'error',
        'no-var': 'error',
        'no-void': 'error',
        //"prefer-arrow/prefer-arrow-functions": "error",
        'prefer-const': 'error',
        'quote-props': [
            'error',
            'consistent'
        ],
        'quotes': 'off',
        'require-await': 'off',
        //"unicorn/prefer-ternary": "error",
        'use-isnan': 'error',
        'yoda': 'error',
      // 'jest/no-conditional-expect': 'off',
      // '@typescript-eslint/ban-types': [
      //   'error',
      //   {
      //     types: {
      //       'Number': {
      //         message: 'Use number instead',
      //         fixWith: 'number'
      //       },
      //       'String': {
      //         message: 'Use string instead',
      //         fixWith: 'string'
      //       },
      //       'Boolean': {
      //         message: 'Use boolean instead',
      //         fixWith: 'boolean'
      //       },
      //       'Object': {
      //         message: 'Use object instead',
      //         fixWith: 'object'
      //       },
      //       '{}': {
      //         message: 'Use object instead',
      //         fixWith: 'object'
      //       },
      //       'Symbol': {
      //         message: 'Use symbol instead',
      //         fixWith: 'symbol'
      //       }
      //     }
      //   }
      // ],
      //"no-console": "warn",
      //* Avoid Bugs
      //'no-undef': 'error',
      'semi': 'error',
      'semi-spacing': 'error',
      //* Best Practices
      //"eqeqeq": "warn",
      //"no-invalid-this": "error",
      'no-return-assign': 'error',
      'no-unused-expressions': ['error', { 'allowTernary': true }],
      'no-useless-concat': 'error',
      'no-useless-return': 'error',
      'no-constant-condition': 'warn',
      'no-unused-vars': ['warn', { 'argsIgnorePattern': 'req|res|next|__' }],
      //* Enhance Readability
      //"indent": ["error", 2, { "SwitchCase": 1 }],
      'no-mixed-spaces-and-tabs': 'warn',
      'space-before-blocks': 'error',
      'space-in-parens': 'error',
      'space-infix-ops': 'error',
      'space-unary-ops': 'error',
      //"quotes": ["warn", "single"],
      //
      'max-len': ['error', { 'code': 200 }],
      'max-lines': ['error', { 'max': 500 }],
      'keyword-spacing': 'error',
      'multiline-ternary': ['error', 'never'],
      'no-mixed-operators': 'error',
      //
      'no-multiple-empty-lines': ['error', { 'max': 2, 'maxEOF': 1 }],
      'no-whitespace-before-property': 'error',
      'nonblock-statement-body-position': 'error',
      'object-property-newline': [
        'error',
        { 'allowAllPropertiesOnSameLine': true }
      ],
      //* ES6
      'arrow-spacing': 'error',
      'no-confusing-arrow': 'error',
      //"no-duplicate-imports": "error",
      //'no-var': 'error',
      'object-shorthand': 'off',
      //"prefer-const": "error",
      'prefer-template': 'warn',
      //'@typescript-eslint/array-type': ['error', {default: 'array'}],
      //'@typescript-eslint/explicit-module-boundary-types': 'error',
      //'@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': 'error',
      //'@typescript-eslint/explicit-function-return-type': 'error',
      //'object-shorthand': ['error', 'always'],
      'prefer-destructuring': [
        'error',
        {
          array: false,
          object: true
        },
        {
          enforceForRenamedProperties: false
        }
      ],
      //'no-console': ['warn', {allow: ['warn', 'error']}],
      'no-alert': 'error',
      'no-debugger': 'error'
    }
  }
];