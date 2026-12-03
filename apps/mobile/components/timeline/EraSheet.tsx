import { X } from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { PoweredByDeapi } from '@/components/PoweredByDeapi';
import type { Tone } from '@/lib/tone';
import { f } from '@/theme/app';
import { SideDrawer } from './SideDrawer';
import { SourceChip } from './SourceChip';
import { formatLabel, type Stop } from './stops';

// The context of the chosen time, as the web's EraContext (a sheet on phones): the band over a line in its color, the
// name, its source, the year (and when it was imagined, and where), where a vision comes from, how pictures were made
// (one plain line first, the specs behind More), how people looked, Now's own trick, the mood and the approximate
// date, and the way back into the tour. A drawer from the left (the web's phone About), over the photo only.
export function EraSheet({ stop, open, onClose, onTour, tone }: { stop: Stop; open: boolean; onClose: () => void; onTour?: () => void; tone: Tone }) {
  const [more, setMore] = useState(false);
  useEffect(() => setMore(false), [stop.id]);
  const ctx = stop.context;
  return (
    <SideDrawer side="left" open={open} onClose={onClose} tone={tone} label={`About ${stop.name}`}>
        <View style={s.top}>
          <View style={[s.band, { borderBottomColor: ctx.color }]}>
            <Text style={[s.bandText, { color: tone.ink }]}>{ctx.band}</Text>
          </View>
          <Pressable onPress={onClose} hitSlop={4} style={s.close} accessibilityRole="button" accessibilityLabel="Close">
            <X size={18} color={tone.muted} />
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={{ gap: 12, paddingBottom: 4 }} showsVerticalScrollIndicator={false}>
          <View style={{ gap: 6 }}>
            <Text style={[s.name, { color: tone.ink }]}>{stop.name}</Text>
            <SourceChip stop={stop} />
            <Text style={[s.year, { color: tone.muted }]}>
              {formatLabel(stop.label)}
              {stop.madeIn !== undefined ? `, imagined in ${stop.madeIn}` : ''}
              {ctx.region ? `. ${ctx.region}` : ''}
            </Text>
          </View>
          {ctx.inspired?.hint && (
            <Section title="Where it comes from" tone={tone}>
              <Text style={[s.body, { color: tone.ink }]}>{ctx.inspired.hint}</Text>
            </Section>
          )}
          <Section title="How pictures were made" tone={tone}>
            <Text style={[s.body, { color: tone.ink }]}>
              <Text style={{ fontFamily: f.semibold }}>{ctx.medium}. </Text>
              {ctx.madeLine ? `${ctx.madeLine[0].toUpperCase()}${ctx.madeLine.slice(1)}.` : ctx.made}
            </Text>
            {!!ctx.madeLine && !!ctx.made && (
              <>
                <Pressable onPress={() => setMore((m) => !m)} hitSlop={10} accessibilityRole="button" accessibilityState={{ expanded: more }} style={{ alignSelf: 'flex-start', minHeight: 32, justifyContent: 'center' }}>
                  <Text style={[s.more, { color: tone.ink }]}>{more ? 'Less' : 'More'}</Text>
                </Pressable>
                {more && <Text style={[s.small, { color: tone.muted }]}>{ctx.made}</Text>}
              </>
            )}
          </Section>
          <Section title="How people looked" tone={tone}>
            <Text style={[s.body, { color: tone.ink }]}>{ctx.people}</Text>
          </Section>
          {stop.id === 'now' && (
            <Section title="Older or younger" tone={tone}>
              <Text style={[s.body, { color: tone.ink }]}>Set the age to show, beside your photo, and develop: only your age changes. The camera, the light and your clothes stay as they are.</Text>
            </Section>
          )}
          {(!!ctx.mood || ctx.about) && (
            <Text style={[s.small, { color: tone.muted }]}>
              {ctx.mood ? `Mood: ${ctx.mood}.` : ''} {ctx.about ? 'The date is approximate: the work places it only roughly.' : ''}
            </Text>
          )}
          {onTour && (
            <Pressable onPress={onTour} style={{ alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center' }} accessibilityRole="button">
              <Text style={[s.more, { color: tone.muted }]}>Take the tour</Text>
            </Pressable>
          )}
          <PoweredByDeapi tone={tone} />
        </ScrollView>
    </SideDrawer>
  );
}

function Section({ title, children, tone }: { title: string; children: React.ReactNode; tone: Tone }) {
  return (
    <View style={{ gap: 4 }}>
      <Text style={[s.h, { color: tone.muted }]}>{title}</Text>
      {children}
    </View>
  );
}

const s = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  band: { borderBottomWidth: 1.5, paddingHorizontal: 8, paddingVertical: 4 },
  bandText: { fontFamily: f.semibold, fontSize: 11, letterSpacing: 0.66, textTransform: 'uppercase' },
  close: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginRight: -8 },
  name: { fontFamily: f.titleItalic, fontSize: 24, lineHeight: 28 },
  year: { fontFamily: f.mono, fontSize: 12 },
  h: { fontFamily: f.semibold, fontSize: 11, letterSpacing: 0.66, textTransform: 'uppercase' },
  body: { fontFamily: f.regular, fontSize: 13, lineHeight: 19 },
  small: { fontFamily: f.regular, fontSize: 12, lineHeight: 17 },
  more: { fontFamily: f.semibold, fontSize: 12, textDecorationLine: 'underline' },
});
