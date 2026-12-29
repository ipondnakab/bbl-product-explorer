import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import { colors, radius } from '@/src/theme';

export function ProductImage({ uri, title }: { uri: string; title: string }) {
  const [failedUri, setFailedUri] = useState<string>();
  if (!uri || failedUri === uri) {
    return (
      <View style={styles.placeholder}>
        <Text style={styles.label}>No image</Text>
      </View>
    );
  }
  return (
    <Image
      source={{ uri }}
      accessibilityLabel={title}
      resizeMode="contain"
      style={styles.image}
      onError={() => setFailedUri(uri)}
    />
  );
}

const styles = StyleSheet.create({
  image: { width: '100%', height: '100%' },
  placeholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    borderRadius: radius.sm,
  },
  label: { color: colors.muted, fontSize: 13 },
});
