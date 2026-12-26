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

function collectDuplicateKeys(filePath) {
  const source = fs.readFileSync(filePath, 'utf8');
  const sourceFile = ts.createSourceFile(filePath, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const duplicates = [];

  function visit(node, pathParts) {
    if (ts.isObjectLiteralExpression(node)) {
      const seen = new Map();
      for (const prop of node.properties) {
        if (!ts.isPropertyAssignment(prop) && !ts.isShorthandPropertyAssignment(prop)) continue;
        const name = prop.name;
        if (!name || !(ts.isIdentifier(name) || ts.isStringLiteral(name) || ts.isNumericLiteral(name))) continue;
        const key = name.text;
        const full = [...pathParts, key].join('.');
        if (seen.has(key)) duplicates.push(full);
        else seen.set(key, true);
        if (ts.isPropertyAssignment(prop)) visit(prop.initializer, [...pathParts, key]);
      }
      return;
    }
    ts.forEachChild(node, child => visit(child, pathParts));
  }

  visit(sourceFile, []);
  return duplicates;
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
  const duplicateKeys = collectDuplicateKeys(ptPath);
  if (duplicateKeys.length) {
    failed = true;
    console.error(`${file}: duplicate keys=${duplicateKeys.join(', ')}`);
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
