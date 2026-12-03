import * as Linking from 'expo-linking';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Star } from '@/components/MomentsChip';
import { NOW_TONE, Screen } from '@/components/Screen';
import { signedIn, useAccount } from '@/lib/account';
import { SITE_URL } from '@/lib/api';
import { versionLine } from '@/lib/version';
import { c, f, radius } from '@/theme/app';

// Profile, the fifth tab, as the web's account menu and sign-in: the account, its Moments (the balance and today's
// free ones), the legal links of the web's footer and the operator. Signing in on a dev server is the dev sign-in (any
// email, api/mobile/dev-login, never on a public server); the magic link comes with the real flow. The consent line is
// the web's sign-in one (18 or older, Terms, Content Policy, Privacy).
const t = NOW_TONE;
const legal = (slug: string) => `${SITE_URL}/${slug}`;
const LINKS: [string, string][] = [
  ['Terms', legal('terms')],
  ['Refunds', `${legal('terms')}#refunds`],
  ['Privacy', legal('privacy')],
  ['Cookies', legal('cookies')],
  ['Content Policy', legal('content-policy')],
  ['Company details', legal('legal')],
];
// the cards: 18 px corners with 16 px of padding, so what sits inside them takes 18 - 16 = 2, the scale's xs (3)
const INNER = radius.xs;

export default function Profile() {
  const { me, signIn, signOut } = useAccount();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const go = async () => {
    setBusy(true);
    setError(null);
    try {
      await signIn(email);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const open = (url: string) => Linking.openURL(url);
  return (
    <Screen title={signedIn(me) ? (me?.nickname ?? 'Your account') : 'Sign in'} line={signedIn(me) ? me?.email : 'Keep your pictures and your Moments on every device.'} keyboardShouldPersistTaps="handled">
      {!me ? (
        <ActivityIndicator color={t.brand} />
      ) : signedIn(me) ? (
        <View style={s.card}>
          <View style={s.row}>
            <Star size={20} />
            <Text style={s.big}>{me.stardust ?? 0}</Text>
            <Text style={s.unit}>Moments to spend</Text>
          </View>
          {me.freeStardustPerDay ? (
            <Text style={s.small}>
              Free today: {me.freeStardustLeft ?? 0} of {me.freeStardustPerDay} Moments. 1 Moment is one cent.
            </Text>
          ) : null}
          <Pressable onPress={signOut} style={s.ghost} accessibilityRole="button">
            <Text style={s.ghostText}>Sign out</Text>
          </Pressable>
        </View>
      ) : (
        <View style={s.card}>
          <Text style={s.label}>Email</Text>
          <TextInput value={email} onChangeText={setEmail} placeholder="you@example.com" placeholderTextColor={t.mutedSurface} autoCapitalize="none" autoComplete="email" keyboardType="email-address" style={s.input} onSubmitEditing={go} returnKeyType="go" />
          {error && <Text style={s.error}>{error}</Text>}
          <Pressable onPress={go} disabled={busy} style={[s.cta, busy && { opacity: 0.6 }]} accessibilityRole="button">
            {busy ? <ActivityIndicator color={c.text.onAccent} /> : <Text style={s.ctaText}>Sign in</Text>}
          </Pressable>
          <Text style={s.small}>{me.devLinks ? 'Dev server: you are signed in at once, no email is sent.' : 'We send you a link to sign in.'}</Text>
          <Text style={s.small}>
            By continuing, you confirm you are 18 or older and agree to our{' '}
            <Text style={s.inline} onPress={() => open(legal('terms'))}>
              Terms of Service
            </Text>{' '}
            and{' '}
            <Text style={s.inline} onPress={() => open(legal('content-policy'))}>
              Content Policy
            </Text>
            . Our{' '}
            <Text style={s.inline} onPress={() => open(legal('privacy'))}>
              Privacy Policy
            </Text>{' '}
            says how we handle your data.
          </Text>
        </View>
      )}
      <View style={s.links}>
        <Pressable onPress={() => open(`${SITE_URL}/about`)} style={s.link} accessibilityRole="link">
          <Text style={s.linkText}>About TimeGennie</Text>
        </Pressable>
        {LINKS.map(([label, href]) => (
          <Pressable key={label} onPress={() => open(href)} style={s.link} accessibilityRole="link">
            <Text style={s.linkText}>{label}</Text>
          </Pressable>
        ))}
      </View>
      <Text style={s.operator}>Operated by COINAXE LTD (Malta)</Text>
      <Text style={s.operator}>{versionLine()}</Text>
    </Screen>
  );
}

const s = StyleSheet.create({
  card: { borderRadius: radius.xl, backgroundColor: t.panel, padding: 16, gap: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  big: { fontFamily: f.monoBold, fontSize: 28, color: t.ink },
  unit: { fontFamily: f.medium, fontSize: 15, color: t.muted },
  small: { fontFamily: f.regular, fontSize: 13, lineHeight: 18, color: t.muted },
  inline: { color: t.ink, textDecorationLine: 'underline' },
  label: { fontFamily: f.semibold, fontSize: 12, color: t.muted, textTransform: 'uppercase', letterSpacing: 0.8 },
  input: { height: 48, borderRadius: INNER, borderWidth: 1, borderColor: t.lineStrong, backgroundColor: t.low, paddingHorizontal: 14, color: t.ink, fontFamily: f.regular, fontSize: 16 },
  error: { fontFamily: f.medium, fontSize: 13, color: c.text.destructive },
  cta: { height: 48, borderRadius: INNER, backgroundColor: t.cta, alignItems: 'center', justifyContent: 'center' },
  ctaText: { fontFamily: f.semibold, fontSize: 16, color: c.text.onAccent },
  ghost: { height: 44, borderRadius: INNER, borderWidth: 1, borderColor: t.lineStrong, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  ghostText: { fontFamily: f.semibold, fontSize: 15, color: t.ink },
  links: { marginTop: 20, borderRadius: radius.xl, backgroundColor: t.panel, overflow: 'hidden' },
  link: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: t.line },
  linkText: { fontFamily: f.medium, fontSize: 15, color: t.ink },
  operator: { fontFamily: f.regular, fontSize: 12, color: t.muted, textAlign: 'center', marginTop: 16 },
});
