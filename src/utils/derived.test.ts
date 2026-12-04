import { describe, expect, it, vi } from 'vitest';
import { getDerived, normalizeDerived } from './derived';

describe('normalizeDerived', () => {
  it('returns an empty object for undefined', () => {
    expect(normalizeDerived(undefined)).toEqual({});
  });

  it('copies uppercase keys to lowercase without overwriting existing lowercase values', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(normalizeDerived({ HP: 40, hp: 35, EP: 20 })).toMatchObject({ hp: 35, ep: 20 });
  });

  it('leaves already-lowercase maps unchanged', () => {
    expect(normalizeDerived({ hp: 10, acv: 3 })).toEqual({ hp: 10, acv: 3 });
  });
});

describe('getDerived', () => {
  it('prefers the lowercase key', () => {
    expect(getDerived({ hp: 10, HP: 99 }, 'HP')).toBe(10);
  });

  it('falls back to the uppercase key', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(getDerived({ DCV: 4 }, 'dcv')).toBe(4);
  });

  it('returns undefined for missing maps and keys', () => {
    expect(getDerived(undefined, 'hp')).toBeUndefined();
    expect(getDerived({ hp: 1 }, 'sv')).toBeUndefined();
  });
});
