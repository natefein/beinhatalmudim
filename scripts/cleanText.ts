// Re-export the shared pure sanitizer so pipeline scripts keep importing from './cleanText' (D-012, D-028).
export { cleanText, plainText, stripNikud, isBlank, isHadran } from '../src/lib/sanitizeSefariaText';
