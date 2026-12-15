import { SHORTCUT_LINKS } from '../screens/SiriGuideScreen';

test('every Siri link opens one of our own screens', () => {
  for (const link of SHORTCUT_LINKS) expect(link.url.startsWith('sentinel://')).toBe(true);
});
