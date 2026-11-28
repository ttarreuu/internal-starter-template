// Root lint covers core, modules and generator.
// Each starter has its own eslint.config.js (they are copied into customer projects).
import base from './core/configs/eslint.js';

export default [{ ignores: ['starters/**'] }, ...base];
