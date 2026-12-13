import { describe, expect, it } from 'vitest';
import { formatInr } from './format';

describe('formatInr', () => {
  it('formats whole Indian-rupee amounts without decimal noise', () => {
    expect(formatInr(1499)).toBe('₹1,499');
  });
});
