import { ReactNode } from 'react';
import { Pressable, ViewStyle, StyleProp } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { motion } from './theme';

export const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);
export const EASE_IN_OUT = Easing.bezier(0.77, 0, 0.175, 1);

// Press feedback: scale 0.97 on press-in, commit on press-out. 44pt minimum target via hitSlop.
export function Press({ children, onPress, style, label, haptic, hit = 6 }: {
  children: ReactNode; onPress: () => void; style?: StyleProp<ViewStyle>; label: string;
  haptic?: 'light' | 'select' | 'medium'; hit?: number;
}) {
  const s = useSharedValue(1);
  const a = useAnimatedStyle(() => ({ transform: [{ scale: s.get() }] }));
  return (
    <Animated.View style={[a, style, { alignItems: 'center', justifyContent: 'center' }]}>
      <Pressable
        accessibilityRole="button" accessibilityLabel={label} hitSlop={hit}
        pressRetentionOffset={20}
        onPressIn={() => s.set(withTiming(0.97, { duration: motion.press, easing: EASE_OUT }))}
        onPressOut={() => s.set(withTiming(1, { duration: motion.press, easing: EASE_OUT }))}
        onPress={() => {
          if (haptic === 'select') Haptics.selectionAsync();
          else if (haptic) Haptics.impactAsync(haptic === 'medium' ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light);
          onPress();
        }}
        style={{ alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%' }}
      >{children}</Pressable>
    </Animated.View>
  );
}

export const fmt = (s: number) => {
  const t = Math.max(0, Math.floor(s || 0));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};
