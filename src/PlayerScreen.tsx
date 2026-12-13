import { useEffect } from 'react';
import { View, Text, StyleSheet, useWindowDimensions } from 'react-native';
import Animated, { FadeIn, FadeOut, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { usePlayer } from './audio';
import { color, radius, space, type } from './theme';
import { EASE_IN_OUT, EASE_OUT, Press } from './ui';
import { Scrubber } from './Scrubber';
import { Library, Next, Pause, Play, Prev } from './Icons';

export function PlayerScreen({ onOpenLibrary }: { onOpenLibrary: () => void }) {
  const { current, playing, position, duration, toggle, next, prev, seek, tracks } = usePlayer();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const size = Math.min(width - space.xl * 2, 380);

  // State indication: the cover settles forward when playing and drifts gently; it rests when paused.
  const lift = useSharedValue(0);
  const scale = useSharedValue(0.94);
  useEffect(() => {
    if (reduced) { scale.set(1); return; }
    scale.set(withTiming(playing ? 1 : 0.94, { duration: 420, easing: EASE_OUT }));
    lift.set(playing
      ? withRepeat(withTiming(-7, { duration: 3400, easing: EASE_IN_OUT }), -1, true)
      : withTiming(0, { duration: 500, easing: EASE_OUT }));
  }, [playing, reduced]);
  const cover = useAnimatedStyle(() => ({ transform: [{ translateY: lift.get() }, { scale: scale.get() }] }));

  return (
    <View style={s.root}>
      <Animated.Image key={current.id} source={current.cover} resizeMode="cover" style={StyleSheet.absoluteFill}
        entering={FadeIn.duration(500).easing(EASE_OUT)} exiting={FadeOut.duration(300)} />
      <BlurView intensity={70} tint="light" style={StyleSheet.absoluteFill} />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: color.veil }]} />

      <View style={[s.body, { paddingTop: insets.top + space.xl, paddingBottom: insets.bottom + space.lg }]}>
        <View style={{ alignItems: 'center' }}>
          <Animated.View style={[s.coverShadow, { width: size, height: size }, cover]}>
            <Animated.Image key={current.id} source={current.cover} style={[s.cover, { width: size, height: size }]}
              entering={FadeIn.duration(400).easing(EASE_OUT)} accessibilityLabel={`Cover art for ${current.title}`} />
          </Animated.View>
        </View>

        <View style={{ gap: space.xl }}>
          <View style={{ gap: space.xs }}>
            <Text style={type.display} numberOfLines={1} accessibilityRole="header">{current.title}</Text>
            <Text style={type.body} numberOfLines={1}>{current.artist}</Text>
          </View>

          <Scrubber position={position} duration={duration} onSeek={seek} />

          <View style={s.controls}>
            <Press label="Previous track" haptic="select" onPress={prev} style={s.side}><Prev color={color.ink} /></Press>
            <Press label={playing ? 'Pause' : 'Play'} haptic="light" onPress={toggle} style={s.main} hit={4}>
              {playing ? <Pause color={color.onSlate} size={30} /> : <Play color={color.onSlate} size={30} />}
            </Press>
            <Press label="Next track" haptic="select" onPress={next} style={s.side}><Next color={color.ink} /></Press>
          </View>

          <Press label="Open library" onPress={onOpenLibrary} style={s.libWrap}>
            <View style={s.lib}>
              <Library color={color.ink} />
              <Text style={[type.title, { fontSize: 15 }]}>Library</Text>
              <Text style={type.meta}>{tracks.length} tracks</Text>
            </View>
          </Press>
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.mist, overflow: 'hidden' },
  body: { flex: 1, justifyContent: 'space-between', paddingHorizontal: space.xl },
  coverShadow: { borderRadius: radius.card, shadowColor: color.ink, shadowOpacity: 0.2, shadowRadius: 32, shadowOffset: { width: 0, height: 18 }, elevation: 12 },
  cover: { borderRadius: radius.card },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.xxl },
  side: { width: 56, height: 56 },
  main: { width: 76, height: 76, borderRadius: 38, backgroundColor: color.slate, shadowColor: color.slate, shadowOpacity: 0.28, shadowRadius: 18, shadowOffset: { width: 0, height: 10 }, elevation: 8 },
  libWrap: { alignSelf: 'center' },
  lib: { flexDirection: 'row', alignItems: 'center', gap: space.sm, height: 48, paddingHorizontal: space.xl, borderRadius: radius.pill, backgroundColor: color.glass, borderWidth: 1, borderColor: color.edge },
});
