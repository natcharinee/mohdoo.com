import js from '@eslint/js';
import globals from 'globals';

// เว็บเป็นสคริปต์ธรรมดา (ไม่มี bundler): ไฟล์ .js ที่ราก = เบราว์เซอร์ · api/ tests/ dev-server = Node
export default [
  { ignores: ['node_modules/**', 'Claude outputs/**', 'ai-logs/**', 'notes/**', 'assets/**', '.data/**'] },
  js.configs.recommended,
  {
    files: ['*.js', 'i18n/*.js', 'lib/calc/browser.js'],
    languageOptions: { ecmaVersion: 2023, sourceType: 'script', globals: { ...globals.browser } },
    // สคริปต์เบราว์เซอร์แชร์ตัวแปรข้ามไฟล์ผ่าน <script> (ไม่มี import) → ตรวจ undef/unused ต่อไฟล์ไม่ได้
    rules: { 'no-undef': 'off', 'no-unused-vars': 'off' },
  },
  // script.js ตั้งใจครอบ applyUser/screen ของไฟล์อื่น
  { files: ['script.js'], rules: { 'no-redeclare': 'off', 'no-func-assign': 'off' } },
  { files: ['sw.js'], languageOptions: { globals: { ...globals.serviceworker } } },
  { files: ['eslint.config.js'], languageOptions: { sourceType: 'module', globals: { ...globals.node } } },
  {
    files: ['api/**/*.js', 'dev-server.mjs', 'tests/**/*.mjs', 'tools/**/*.mjs', 'lib/**/*.js'],
    languageOptions: { ecmaVersion: 2023, sourceType: 'module', globals: { ...globals.node } },
    rules: { 'no-unused-vars': ['warn', { args: 'none', caughtErrors: 'none', ignoreRestSiblings: true, varsIgnorePattern: '^_' }] },
  },
  { rules: { 'no-empty': ['error', { allowEmptyCatch: true }] } },
];
