export const libraryFile = (type: string, data: unknown, name = `${type}.json`) =>
  new File([JSON.stringify({ type, version: 1, data })], name, { type: 'application/json' });
