/** Marks a contract function whose body lands in a later task. */
export function notImplemented(name: string): never {
  throw new Error(`not implemented: ${name}`);
}
