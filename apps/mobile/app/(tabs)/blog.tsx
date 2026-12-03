import { Image } from 'expo-image';
import * as Linking from 'expo-linking';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { NOW_TONE, Screen } from '@/components/Screen';
import { BLOG_URL, POSTS } from '@/lib/blog';
import { f, radius } from '@/theme/app';

// Blog, the second tab (family rule: five tabs; short of places, Blog fills the second): the landing's stories from
// the timeline, its stop pages. An article opens on the landing.
const t = NOW_TONE;

export default function Blog() {
  return (
    <Screen title="Stories from the timeline" line="One look of one time in each, told with real pictures of our sample people, and how to make yours.">
      <View style={{ gap: 18 }}>
        {POSTS.map((p) => (
          <Pressable key={p.slug} onPress={() => Linking.openURL(p.href)} style={s.card} accessibilityRole="link" accessibilityLabel={p.title}>
            <View>
              <Image source={{ uri: p.image }} style={s.pic} contentFit="cover" contentPosition={{ top: '22%' }} accessibilityLabel={p.alt} />
              <View style={s.tag}>
                <Text style={s.tagText}>{p.tag}</Text>
              </View>
            </View>
            <View style={s.text}>
              <Text style={s.title}>{p.title}</Text>
              <Text style={s.line}>{p.line}</Text>
            </View>
          </Pressable>
        ))}
        <Pressable onPress={() => Linking.openURL(BLOG_URL)} style={s.all} accessibilityRole="link">
          <Text style={s.allText}>The whole blog</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  card: { borderRadius: radius.lg, overflow: 'hidden', backgroundColor: t.panel },
  pic: { width: '100%', aspectRatio: 4 / 3, backgroundColor: t.raised },
  tag: { position: 'absolute', left: 12, top: 12, borderRadius: radius.xs, backgroundColor: 'rgba(18,18,18,0.75)', paddingHorizontal: 8, paddingVertical: 4 },
  tagText: { fontFamily: f.mono, fontSize: 11, color: t.ink, textTransform: 'uppercase' },
  text: { padding: 16, gap: 6 },
  title: { fontFamily: f.title, fontSize: 24, lineHeight: 28, color: t.ink },
  line: { fontFamily: f.regular, fontSize: 14, lineHeight: 20, color: t.muted },
  all: { height: 48, borderRadius: radius.lg, borderWidth: 1, borderColor: t.lineStrong, alignItems: 'center', justifyContent: 'center' },
  allText: { fontFamily: f.semibold, fontSize: 15, color: t.ink },
});
