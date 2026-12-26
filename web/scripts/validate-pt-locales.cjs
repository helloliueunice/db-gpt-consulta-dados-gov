#!/usr/bin/env node
/**
 * Validate that Brazilian Portuguese locale files expose the same keys as English.
 */
const fs = require('fs');
const path = require('path');
const ts = require('typescript');

const root = path.join(__dirname, '..', 'locales');

function loadModule(filePath) {
  const source = fs.readFileSync(filePath, 'utf8');
  const transpiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true },
    fileName: filePath,
  }).outputText;
  const module = { exports: {} };
  const dirname = path.dirname(filePath);
  const localRequire = request => {
    if (request.startsWith('.')) {
      const resolved = path.resolve(dirname, request);
      const candidate = fs.existsSync(resolved)
        ? resolved
        : fs.existsSync(`${resolved}.ts`)
          ? `${resolved}.ts`
          : `${resolved}.js`;
      return loadModule(candidate);
    }
    return require(request);
  };
  const fn = new Function('require', 'module', 'exports', transpiled);
  fn(localRequire, module, module.exports);
  return module.exports;
}

function collectKeys(value, prefix = '') {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return Object.keys(value).flatMap(key => collectKeys(value[key], prefix ? `${prefix}.${key}` : key));
  }
  return [prefix];
}

function unwrap(mod) {
  if (!mod || typeof mod !== 'object') return mod;
  if (mod.default) return unwrap(mod.default);
  const keys = Object.keys(mod).filter(key => key !== '__esModule');
  if (keys.length === 1 && mod[keys[0]] && typeof mod[keys[0]] === 'object') {
    return mod[keys[0]];
  }
  return mod;
}

const files = [
  'chat.ts',
  'common.ts',
  'dashboard.ts',
  'financial.ts',
  'flow.ts',
  'knowledgeSource.ts',
  'observability.ts',
  'plugins.ts',
  'semanticCenter.ts',
  'semanticProvenance.ts',
  'taskflow.ts',
  'wiki.ts',
  'index.ts',
];

let failed = false;
for (const file of files) {
  const enPath = path.join(root, 'en', file);
  const ptPath = path.join(root, 'pt', file);
  if (!fs.existsSync(ptPath)) {
    console.error(`Missing ${ptPath}`);
    failed = true;
    continue;
  }
  const enKeys = new Set(collectKeys(unwrap(loadModule(enPath))));
  const ptKeys = new Set(collectKeys(unwrap(loadModule(ptPath))));
  const missing = [...enKeys].filter(key => !ptKeys.has(key));
  const extra = [...ptKeys].filter(key => !enKeys.has(key));
  if (missing.length || extra.length) {
    failed = true;
    console.error(`${file}: missing=${missing.length} extra=${extra.length}`);
    if (missing.length) console.error('  missing sample:', missing.slice(0, 8).join(', '));
    if (extra.length) console.error('  extra sample:', extra.slice(0, 8).join(', '));
  } else {
    console.log(`${file}: ${enKeys.size} keys OK`);
  }
}

if (failed) process.exit(1);
console.log('Portuguese locale validation passed.');
