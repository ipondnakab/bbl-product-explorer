import { useEffect, type PropsWithChildren } from 'react';
import {
  AccessibilityInfo,
  Animated,
  StyleSheet,
  useAnimatedValue,
  View,
  type ViewStyle,
} from 'react-native';

import { colors, radius } from '@/src/theme';

export function Skeleton({ label, children }: PropsWithChildren<{ label: string }>) {
  const opacity = useAnimatedValue(1);

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence(
        [0.5, 1].map((toValue) =>
          Animated.timing(opacity, {
            toValue,
            duration: 750,
            useNativeDriver: true,
            isInteraction: false,
          }),
        ),
      ),
    );
    let active = true;
    function update(reduced: boolean) {
      if (reduced) {
        pulse.stop();
        opacity.setValue(1);
      } else {
        pulse.reset();
        pulse.start();
      }
    }
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', update);
    AccessibilityInfo.isReduceMotionEnabled().then((reduced) => {
      if (active) update(reduced);
    });
    return () => {
      active = false;
      subscription.remove();
      pulse.stop();
    };
  }, [opacity]);

  return (
    <Animated.View
      accessible
      accessibilityLabel={label}
      accessibilityRole="progressbar"
      accessibilityState={{ busy: true }}
      style={[styles.container, { opacity }]}
    >
      {children}
    </Animated.View>
  );
}

export function SkeletonBlock({ width, height }: Pick<ViewStyle, 'width' | 'height'>) {
  return <View style={[styles.block, { width, height }]} />;
}

const styles = StyleSheet.create({
  container: { flex: 1, overflow: 'hidden' },
  block: { backgroundColor: colors.border, borderRadius: radius.sm },
});
