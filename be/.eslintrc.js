module.exports = {
  env: {
    node: true,
    es2021: true,
  },
  plugins: ['unicorn', 'prettier'],
  extends: ['plugin:prettier/recommended'],
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
  },
  rules: {
    'prettier/prettier': ['error'],
    'unicorn/filename-case': [
      'warn',
      {
        case: 'kebabCase',
      },
    ],
  },
  ignorePatterns: ['dist', 'node_modules', '*.js', 'prisma'],
};

