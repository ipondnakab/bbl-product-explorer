import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import { colors, radius, typography } from '@/src/theme';

type Props = {
  uri: string;
  title: string;
  aspectRatio?: number;
  onRatio?: (ratio: number) => void;
};

export function ProductImage({ uri, title, aspectRatio, onRatio }: Props) {
  const [failedUri, setFailedUri] = useState<string>();
  if (!uri || failedUri === uri) {
    return (
      <View style={[styles.placeholder, aspectRatio !== undefined && styles.missing]}>
        <Text style={styles.label}>No image</Text>
      </View>
    );
  }
  return (
    <Image
      source={{ uri }}
      accessibilityLabel={title}
      resizeMode="contain"
      style={aspectRatio ? { width: '100%', aspectRatio } : styles.image}
      onLoad={
        onRatio
          ? ({ nativeEvent: { source } }) => {
              if (source.width > 0 && source.height > 0) {
                onRatio(Math.max(0.68, Math.min(1.5, source.width / source.height)));
              }
            }
          : undefined
      }
      onError={() => setFailedUri(uri)}
    />
  );
}

const styles = StyleSheet.create({
  missing: { flex: 0, height: 120 },
  image: { width: '100%', height: '100%' },
  placeholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    borderRadius: radius.sm,
  },
  label: { ...typography.note, color: colors.muted },
});
