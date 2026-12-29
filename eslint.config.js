import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript'
import skipFormatting from 'eslint-config-prettier/flat'
import pluginVue from 'eslint-plugin-vue'

export default defineConfigWithVueTs(
  { ignores: ['dist/**', '.vercel/**', '.claude/**', 'assets-src/**'] },
  pluginVue.configs['flat/recommended'],
  vueTsConfigs.recommended,
  skipFormatting,
  {
    rules: {
      // optional props already read as undefined through their types
      'vue/require-default-prop': 'off',
      // only used on SVG that ships with the site
      'vue/no-v-html': 'off',
      // Walkman, Starfield and the like are clear on their own
      'vue/multi-word-component-names': 'off',
      '@typescript-eslint/no-unused-expressions': ['error', { allowShortCircuit: true, allowTernary: true }],
    },
  },
  {
    // shared code must not depend on a feature
    files: ['src/{components,composables,data,lib}/**'],
    rules: { '@typescript-eslint/no-restricted-imports': ['error', { patterns: ['@/features/*'] }] },
  },
  {
    // window keys go through useKeys, so only the window on top hears them
    files: ['src/**'],
    ignores: ['src/composables/useKeys.ts'],
    rules: {
      'no-restricted-syntax': [
        'error',
        { selector: "CallExpression[callee.property.name='addEventListener'][arguments.0.value='keydown']", message: 'Use useKeys().' },
      ],
    },
  },
)
