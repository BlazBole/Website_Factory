import {
  resolveWebsiteExperience,
  resolveWebsiteTheme,
} from '@website-factory/contracts';
import { describe, expect, it } from 'vitest';

describe('website experience routing', () => {
  it('maps niches to a conversion-focused experience', () => {
    expect(resolveWebsiteExperience('accounting')).toBe('expert');
    expect(resolveWebsiteExperience('hairdresser')).toBe('appointment');
    expect(resolveWebsiteExperience('electrician')).toBe('rapid_service');
    expect(resolveWebsiteExperience('construction')).toBe('project_showcase');
    expect(resolveWebsiteExperience('hospitality')).toBe('local_business');
  });

  it('selects a recommended theme only when auto is requested', () => {
    expect(resolveWebsiteTheme('hairdresser', 'auto')).toBe('warm');
    expect(resolveWebsiteTheme('health', 'auto')).toBe('emerald');
    expect(resolveWebsiteTheme('accounting', 'auto')).toBe('slate');
    expect(resolveWebsiteTheme('hairdresser', 'slate')).toBe('slate');
  });
});
