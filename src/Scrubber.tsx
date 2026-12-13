import { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import * as Haptics from 'expo-haptics';
import { color, type } from './theme';
import { fmt } from './ui';

const THUMB = 18;
export function Scrubber({ position, duration, onSeek }: { position: number; duration: number; onSeek: (s: number) => void }) {
  const w = useSharedValue(1);
  const p = useSharedValue(0);
  const dur = useSharedValue(0);
  const scrubbing = useSharedValue(false);
  const [shown, setShown] = useState<number | null>(null);

  useEffect(() => { dur.set(duration); }, [duration]);
  useEffect(() => {
    if (scrubbing.get()) return;
    p.set(withTiming(duration ? Math.min(1, position / duration) : 0, { duration: 260, easing: Easing.linear }));
  }, [position, duration]);

  const done = (frac: number) => { onSeek(frac * duration); setShown(null); Haptics.selectionAsync(); };
  const live = (frac: number) => setShown(frac * duration);

  const pan = Gesture.Pan().minDistance(0)
    .onBegin((e) => { scrubbing.set(true); p.set(Math.min(1, Math.max(0, e.x / w.get()))); })
    .onUpdate((e) => { p.set(Math.min(1, Math.max(0, e.x / w.get()))); })
    .onEnd(() => { scheduleOnRN(done, p.get()); })
    .onFinalize(() => { scrubbing.set(false); });

  const fill = useAnimatedStyle(() => ({ width: p.get() * w.get() }));
  const thumb = useAnimatedStyle(() => ({ transform: [{ translateX: p.get() * (w.get() - THUMB) }] }));

  return (
    <View>
      <GestureDetector gesture={pan}>
        <View style={s.hit} onLayout={(e) => w.set(e.nativeEvent.layout.width)}
          accessible accessibilityRole="adjustable" accessibilityLabel="Playback position"
          accessibilityValue={{ min: 0, max: Math.round(duration), now: Math.round(position) }}>
          <View style={s.rail}><Animated.View style={[s.fill, fill]} /></View>
          <Animated.View style={[s.thumb, thumb]} />
        </View>
      </GestureDetector>
      <View style={s.times}>
        <Text style={type.meta}>{fmt(shown ?? position)}</Text>
        <Text style={type.meta}>{fmt(duration)}</Text>
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  hit: { height: 44, justifyContent: 'center' },
  rail: { height: 4, borderRadius: 2, backgroundColor: color.hair, overflow: 'hidden' },
  fill: { position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: color.slate, borderRadius: 2 },
  thumb: { position: 'absolute', left: 0, width: THUMB, height: THUMB, borderRadius: THUMB / 2, backgroundColor: '#fff', shadowColor: color.ink, shadowOpacity: 0.18, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  times: { flexDirection: 'row', justifyContent: 'space-between', marginTop: -2 },
});
