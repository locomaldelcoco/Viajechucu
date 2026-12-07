export class NotAllowedError extends Error {}

export function ensure(allowed, message) {
  if (!allowed) throw new NotAllowedError(message);
}
