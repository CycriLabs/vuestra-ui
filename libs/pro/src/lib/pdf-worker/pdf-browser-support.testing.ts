/**
 * Adds or removes the features that pdf.js needs, because Node.js does not
 * have all of them. Returns a function that restores the original state.
 */
export function stubPdfFeatures({
  getOrInsertComputed = true,
  sumPrecise = true,
} = {}): () => void {
  const restores = [
    stub(Map.prototype, 'getOrInsertComputed', getOrInsertComputed),
    stub(Math, 'sumPrecise', sumPrecise),
  ];
  return () => restores.forEach(restore => restore());
}

function stub(target: object, name: string, available: boolean) {
  const original = Object.getOwnPropertyDescriptor(target, name);
  Reflect.deleteProperty(target, name);
  if (available) {
    Object.defineProperty(target, name, {
      configurable: true,
      value: () => undefined,
    });
  }
  return () => {
    Reflect.deleteProperty(target, name);
    if (original) {
      Object.defineProperty(target, name, original);
    }
  };
}
