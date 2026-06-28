let counter = 0;
export function v4(): string {
  return `00000000-0000-4000-8000-${String(counter++).padStart(12, '0')}`;
}
export function v1(): string { return v4(); }
export function v3(): string { return v4(); }
export function v5(): string { return v4(); }
export function v6(): string { return v4(); }
export function v7(): string { return v4(); }
export const MAX = 'ffffffff-ffff-ffff-ffff-ffffffffffff';
export const NIL = '00000000-0000-0000-0000-000000000000';
export default { v4, v1, v3, v5, v6, v7, MAX, NIL };
