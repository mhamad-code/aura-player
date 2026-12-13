import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Image, useWindowDimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { Easing, interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { usePlayer } from './audio';
import { Track } from './tracks';
import { color, radius, space, type, font } from './theme';
import { EASE_OUT, Press } from './ui';
import { Plus, Trash } from './Icons';

function Bars() {
  // State indication: bars move only on the row that is playing.
  const bar = (delay: number, h: number) => ({
    width: 3, height: h, borderRadius: 2, backgroundColor: color.slate,
    animationName: { from: { transform: [{ scaleY: 0.35 }] }, to: { transform: [{ scaleY: 1 }] } },
    animationDuration: '700ms', animationDelay: delay, animationIterationCount: 'infinite' as const,
    animationDirection: 'alternate' as const, animationTimingFunction: 'ease-in-out' as const,
  });
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 3, height: 16 }} accessibilityLabel="Playing">
      <Animated.View style={bar(0, 16)} /><Animated.View style={bar(200, 12)} /><Animated.View style={bar(400, 16)} />
    </View>
  );
}

function Row({ t, active, playing, onPlay, onRemove }: { t: Track; active: boolean; playing: boolean; onPlay: () => void; onRemove?: () => void }) {
  return (
    <View style={s.row}>
      <Pressable style={s.rowMain} accessibilityRole="button" accessibilityLabel={`Play ${t.title}`} onPress={() => { Haptics.selectionAsync(); onPlay(); }}>
        <Image source={t.cover} style={s.thumb} />
        <View style={{ flex: 1 }}>
          <Text style={[type.title, active && { color: color.slate }]} numberOfLines={1}>{t.title}</Text>
          <Text style={type.meta} numberOfLines={1}>{t.artist}</Text>
        </View>
        {active && playing ? <Bars /> : null}
      </Pressable>
      {onRemove ? (
        <Pressable accessibilityRole="button" accessibilityLabel={`Remove ${t.title}`} hitSlop={12} style={s.trash} onPress={onRemove}>
          <Trash color={color.inkSoft} />
        </Pressable>
      ) : null}
    </View>
  );
}

export function LibrarySheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const H = Math.round(height * 0.82);
  const y = useSharedValue(H);
  const [mounted, setMounted] = useState(false);
  const [note, setNote] = useState('');
  const { tracks, current, playing, select, addFiles, remove } = usePlayer();
  const own = tracks.filter((t) => t.user);

  const unmount = () => setMounted(false);
  useEffect(() => {
    if (open) {
      setMounted(true);
      y.set(reduced ? withTiming(0, { duration: 160 }) : withSpring(0, { duration: 300, dampingRatio: 0.8 }));
    } else if (mounted) {
      y.set(withTiming(H, { duration: 240, easing: EASE_OUT }, (f) => { if (f) scheduleOnRN(unmount); }));
    }
  }, [open]);

  const pan = Gesture.Pan()
    .onUpdate((e) => { y.set(e.translationY > 0 ? e.translationY : e.translationY / 6); })
    .onEnd((e) => {
      if (e.velocityY > 600 || e.translationY > H * 0.3) scheduleOnRN(onClose);
      else y.set(withSpring(0, { duration: 400, dampingRatio: 0.8, velocity: e.velocityY }));
    });

  const sheet = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() }] }));
  const scrim = useAnimatedStyle(() => ({ opacity: interpolate(y.get(), [0, H], [1, 0], 'clamp') }));

  const add = async () => {
    const n = await addFiles();
    if (n) { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); setNote(`Added ${n} ${n === 1 ? 'song' : 'songs'}`); setTimeout(() => setNote(''), 2500); }
  };

  if (!mounted && !open) return null;
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={open ? 'auto' : 'none'}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(22,35,47,0.28)' }, scrim]}>
        <Pressable style={{ flex: 1 }} accessibilityLabel="Close library" onPress={onClose} />
      </Animated.View>
      <Animated.View style={[s.sheet, { height: H }, sheet]}>
        <BlurView intensity={90} tint="light" style={StyleSheet.absoluteFill} />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: color.glassStrong }]} />
        <GestureDetector gesture={pan}>
          <View style={s.head}>
            <View style={s.grab} />
            <View style={s.headRow}>
              <View>
                <Text style={[type.display, { fontSize: 28, lineHeight: 34 }]} accessibilityRole="header">Library</Text>
                <Text style={type.meta}>{note || `${tracks.length} tracks · ${own.length} yours`}</Text>
              </View>
              <Press label="Add audio files from this device" haptic="light" onPress={add} style={s.add}>
                <View style={s.addIn}><Plus color={color.onSlate} /><Text style={s.addTxt}>Add files</Text></View>
              </Press>
            </View>
          </View>
        </GestureDetector>
        <ScrollView contentContainerStyle={{ paddingHorizontal: space.xl, paddingBottom: insets.bottom + space.xl }}>
          <Text style={[type.meta, s.section]}>Included</Text>
          {tracks.filter((t) => !t.user).map((t) => <Row key={t.id} t={t} active={t.id === current.id} playing={playing} onPlay={() => select(t.id)} />)}
          <Text style={[type.meta, s.section]}>Your files</Text>
          {own.length === 0
            ? <Text style={[type.body, { paddingVertical: space.md }]}>Nothing here yet. Tap Add files to bring in music from your phone.</Text>
            : own.map((t) => <Row key={t.id} t={t} active={t.id === current.id} playing={playing} onPlay={() => select(t.id)}
                onRemove={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); remove(t.id); }} />)}
        </ScrollView>
      </Animated.View>
    </View>
  );
}

const s = StyleSheet.create({
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopLeftRadius: 32, borderTopRightRadius: 32, overflow: 'hidden', borderWidth: 1, borderBottomWidth: 0, borderColor: color.edge },
  head: { paddingHorizontal: space.xl, paddingBottom: space.lg },
  grab: { alignSelf: 'center', width: 36, height: 4, borderRadius: 2, backgroundColor: color.hair, marginVertical: space.md },
  headRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  add: { height: 44 },
  addIn: { flexDirection: 'row', alignItems: 'center', gap: space.sm, height: 44, paddingHorizontal: space.lg, borderRadius: radius.pill, backgroundColor: color.slate },
  addTxt: { fontFamily: font.bold, fontSize: 14, color: color.onSlate },
  section: { marginTop: space.xl, marginBottom: space.sm },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 64 },
  rowMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.sm },
  thumb: { width: 48, height: 48, borderRadius: radius.tile - 4 },
  trash: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
