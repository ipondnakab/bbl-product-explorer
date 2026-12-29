import { useState } from 'react';
import { Keyboard, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, minTouchTarget, radius, spacing, typography } from '@/src/theme';

type Props = {
  query: string;
  onSearch: (value: string) => void;
  categories: string[];
  category: string;
  onSelect: (category: string) => void;
};

export function CatalogSearch({ query, onSearch, categories, category, onSelect }: Props) {
  const [expanded, setExpanded] = useState(false);
  const active = expanded || !!category;
  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <View style={styles.search}>
          <View style={styles.lens}>
            <View style={styles.handle} />
          </View>
          <TextInput
            accessibilityLabel="Search products"
            placeholder="Search products"
            placeholderTextColor={colors.muted}
            style={styles.input}
            value={query}
            onChangeText={onSearch}
            autoCorrect={false}
            returnKeyType="search"
          />
          {!!query && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              onPress={() => onSearch('')}
              style={styles.control}
            >
              <Text style={styles.clear}>×</Text>
            </Pressable>
          )}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Filter by category"
          accessibilityState={{ expanded, selected: !!category }}
          onPress={() => {
            Keyboard.dismiss();
            setExpanded(!expanded);
          }}
          style={[styles.control, styles.filters, active && styles.activeFilter]}
        >
          {[false, true].map((right) => (
            <View key={String(right)} style={[styles.rail, active && styles.light]}>
              <View style={[styles.knob, right && styles.right, active && styles.light]} />
            </View>
          ))}
        </Pressable>
      </View>
      {expanded && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {['', ...categories].map((item) => (
            <Pressable
              key={item}
              accessibilityLabel={item ? `Filter by ${item}` : 'All categories'}
              accessibilityRole="button"
              accessibilityState={{ selected: category === item }}
              onPress={() => onSelect(item)}
              style={styles.option}
            >
              <Text style={[styles.chip, category === item && styles.selected]}>
                {item || 'All'}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: spacing.xl, paddingBottom: spacing.lg, gap: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.sm },
  search: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    paddingLeft: spacing.lg,
    gap: spacing.md,
  },
  input: {
    flex: 1,
    ...typography.input,
    color: colors.text,
    minHeight: minTouchTarget,
    paddingVertical: spacing.sm,
  },
  lens: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1.8,
    borderColor: colors.muted,
    marginBottom: 3,
  },
  handle: {
    position: 'absolute',
    backgroundColor: colors.muted,
    width: 7,
    height: 2,
    bottom: -3,
    right: -5,
    transform: [{ rotate: '45deg' }],
  },
  clear: { ...typography.iconClear, color: colors.muted },
  control: {
    width: minTouchTarget,
    minHeight: minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filters: { backgroundColor: colors.surface, borderRadius: radius.lg, gap: 7 },
  rail: { width: 19, height: 2, borderRadius: 1, backgroundColor: colors.primary },
  knob: {
    position: 'absolute',
    width: 6,
    height: 6,
    top: -2,
    left: 3,
    borderRadius: 3,
    backgroundColor: colors.primary,
  },
  right: { left: 11 },
  light: { backgroundColor: colors.surface },
  option: { justifyContent: 'center', minHeight: minTouchTarget, paddingRight: spacing.sm },
  chip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    ...typography.labelSmall,
    textTransform: 'capitalize',
    borderRadius: radius.xl,
    overflow: 'hidden',
    color: colors.text,
    backgroundColor: colors.surface,
  },
  activeFilter: { backgroundColor: colors.primary },
  selected: { backgroundColor: colors.primary, color: colors.surface },
});
