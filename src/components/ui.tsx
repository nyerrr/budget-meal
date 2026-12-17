import { useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
  type AccessibilityRole,
  type AccessibilityState,
  type Insets,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { colors, radius, spacing, typography } from '@/theme';

type InteractiveState = {
  pressed: boolean;
  hovered: boolean;
  focused: boolean;
};

type InteractivePressableProps = {
  children: ReactNode | ((state: InteractiveState) => ReactNode);
  onPress?: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle> | ((state: InteractiveState) => StyleProp<ViewStyle>);
  containerStyle?: StyleProp<ViewStyle>;
  accessibilityRole?: AccessibilityRole;
  accessibilityLabel?: string;
  accessibilityState?: AccessibilityState;
  hitSlop?: number | Insets;
};

/**
 * Pressable with clear hover, focus, disabled, and subtle animated press states.
 */
export function InteractivePressable({
  children,
  onPress,
  disabled = false,
  style,
  containerStyle,
  accessibilityRole,
  accessibilityLabel,
  accessibilityState,
  hitSlop,
}: InteractivePressableProps) {
  const [focused, setFocused] = useState(false);
  const [scale] = useState(() => new Animated.Value(1));

  const animateScale = (toValue: number, duration: number) => {
    Animated.timing(scale, {
      toValue,
      duration,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View style={[containerStyle, { transform: [{ scale }] }]}>
      <Pressable
        accessibilityRole={accessibilityRole}
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ ...accessibilityState, disabled }}
        disabled={disabled}
        hitSlop={hitSlop}
        onPress={onPress}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onPressIn={() => !disabled && animateScale(0.97, 90)}
        onPressOut={() => !disabled && animateScale(1, 140)}
        style={(state) => {
          const hovered = Boolean((state as { hovered?: boolean }).hovered) && !disabled;
          const pressed = state.pressed && !disabled;
          const resolved =
            typeof style === 'function' ? style({ pressed, hovered, focused }) : style;
          return [
            resolved,
            focused && !disabled && styles.focusRing,
            pressed && styles.pressed,
          ];
        }}
      >
        {(state) => {
          const hovered = Boolean((state as { hovered?: boolean }).hovered) && !disabled;
          const pressed = state.pressed && !disabled;
          return typeof children === 'function'
            ? children({ pressed, hovered, focused })
            : children;
        }}
      </Pressable>
    </Animated.View>
  );
}

export function Chip({
  label,
  active,
  disabled = false,
  onPress,
  accessibilityLabel,
  style,
}: {
  label: string;
  active: boolean;
  disabled?: boolean;
  onPress: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <InteractivePressable
      accessibilityRole="button"
      accessibilityState={{ selected: active, disabled }}
      accessibilityLabel={accessibilityLabel ?? label}
      disabled={disabled}
      onPress={onPress}
      style={({ hovered }) => [
        styles.chip,
        hovered && !active && styles.chipHover,
        active && styles.chipActive,
        active && hovered && styles.chipActiveHover,
        disabled && styles.controlDisabled,
        style,
      ]}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </InteractivePressable>
  );
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'lg',
  disabled = false,
  loading = false,
  style,
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const isDisabled = disabled || loading;

  return (
    <InteractivePressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ hovered }) => [
        styles.button,
        size === 'md' && styles.buttonMd,
        variant === 'primary' && styles.buttonPrimary,
        variant === 'primary' && hovered && styles.buttonPrimaryHover,
        variant === 'secondary' && styles.buttonSecondary,
        variant === 'secondary' && hovered && styles.buttonSecondaryHover,
        variant === 'ghost' && styles.buttonGhost,
        variant === 'ghost' && hovered && styles.buttonGhostHover,
        isDisabled && styles.controlDisabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'primary' ? colors.onAccent : colors.brand}
        />
      ) : (
        <Text
          style={[
            styles.buttonText,
            size === 'md' && styles.buttonTextMd,
            variant === 'secondary' && styles.buttonTextSecondary,
            variant === 'ghost' && styles.buttonTextGhost,
          ]}
        >
          {label}
        </Text>
      )}
    </InteractivePressable>
  );
}

export function Card({
  children,
  style,
  variant = 'default',
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  variant?: 'default' | 'brand' | 'sage' | 'muted';
}) {
  return (
    <View
      style={[
        styles.card,
        variant === 'brand' && styles.cardBrand,
        variant === 'sage' && styles.cardSage,
        variant === 'muted' && styles.cardMuted,
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function Badge({
  label,
  tone = 'neutral',
  style,
}: {
  label: string;
  tone?: 'brand' | 'sage' | 'warning' | 'danger' | 'neutral';
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View
      style={[
        styles.badge,
        tone === 'brand' && styles.badgeBrand,
        tone === 'sage' && styles.badgeSage,
        tone === 'warning' && styles.badgeWarning,
        tone === 'danger' && styles.badgeDanger,
        style,
      ]}
    >
      <Text
        style={[
          styles.badgeText,
          tone === 'brand' && styles.badgeTextBrand,
          tone === 'sage' && styles.badgeTextSage,
          tone === 'warning' && styles.badgeTextWarning,
          tone === 'danger' && styles.badgeTextDanger,
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

export function Checkbox({
  checked,
  tone = 'brand',
}: {
  checked: boolean;
  tone?: 'brand' | 'sage';
}) {
  return (
    <View
      style={[
        styles.checkbox,
        checked && (tone === 'sage' ? styles.checkboxSage : styles.checkboxBrand),
      ]}
    >
      {checked ? (
        <Text
          style={[styles.checkmark, tone === 'sage' ? styles.checkmarkSage : styles.checkmarkBrand]}
        >
          ✓
        </Text>
      ) : null}
    </View>
  );
}

export function SectionHeader({
  title,
  hint,
  right,
}: {
  title: string;
  hint?: string;
  right?: ReactNode;
}) {
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionHeaderText}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {hint ? <Text style={styles.sectionHint}>{hint}</Text> : null}
      </View>
      {right}
    </View>
  );
}

export function StateBanner({
  title,
  message,
  tone = 'info',
  actionLabel,
  onAction,
}: {
  title: string;
  message: string;
  tone?: 'info' | 'warning' | 'error' | 'success';
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <View
      accessibilityRole="alert"
      style={[
        styles.banner,
        tone === 'warning' && styles.bannerWarning,
        tone === 'error' && styles.bannerError,
        tone === 'success' && styles.bannerSuccess,
      ]}
    >
      <Text
        style={[
          styles.bannerTitle,
          tone === 'warning' && styles.bannerTitleWarning,
          tone === 'error' && styles.bannerTitleError,
          tone === 'success' && styles.bannerTitleSuccess,
        ]}
      >
        {title}
      </Text>
      <Text style={styles.bannerMessage}>{message}</Text>
      {actionLabel && onAction ? (
        <Button
          label={actionLabel}
          variant="secondary"
          size="md"
          onPress={onAction}
          style={styles.bannerAction}
        />
      ) : null}
    </View>
  );
}

export function Skeleton({
  height = 16,
  width = '100%',
  borderRadius = radius.sm,
  style,
}: {
  height?: number;
  width?: number | `${number}%`;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[styles.skeleton, { height, width, borderRadius }, style]} />;
}

export function EmptyState({
  title,
  message,
  actionLabel,
  onAction,
}: {
  /** Deprecated: emojis in UI chrome are omitted. */
  icon?: string;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.empty}>
      <Card style={styles.emptyCard}>
        <Text style={styles.emptyOverline}>EMPTY</Text>
        <Text style={styles.emptyTitle}>{title}</Text>
        <Text style={styles.emptyMessage}>{message}</Text>
        {actionLabel && onAction ? (
          <View style={styles.emptyAction}>
            <Button label={actionLabel} onPress={onAction} />
          </View>
        ) : null}
      </Card>
    </View>
  );
}

export function Divider({ style }: { style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.divider, style]} />;
}

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.85,
  },
  focusRing: {
    outlineWidth: 2,
    outlineStyle: 'solid',
    outlineColor: colors.focusRing,
  },
  controlDisabled: {
    opacity: 0.4,
  },
  chip: {
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipHover: {
    backgroundColor: colors.surfaceHover,
    borderColor: colors.borderStrong,
  },
  chipActive: {
    backgroundColor: colors.surface,
    borderColor: colors.brand,
  },
  chipActiveHover: {
    backgroundColor: colors.surface,
    borderColor: colors.brandHover,
  },
  chipText: {
    ...typography.body,
    fontWeight: '600',
    color: colors.text,
  },
  chipTextActive: {
    color: colors.brand,
    fontWeight: '700',
  },
  button: {
    minHeight: 56,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
  },
  buttonMd: {
    minHeight: 44,
    paddingHorizontal: spacing.lg,
  },
  buttonPrimary: {
    backgroundColor: colors.brand,
  },
  buttonPrimaryHover: {
    backgroundColor: colors.brandHover,
  },
  buttonSecondary: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  buttonSecondaryHover: {
    backgroundColor: colors.surfaceHover,
  },
  buttonGhost: {
    backgroundColor: 'transparent',
    minHeight: 44,
  },
  buttonGhostHover: {
    backgroundColor: colors.surfaceMuted,
  },
  buttonText: {
    fontSize: 17,
    lineHeight: 24,
    fontWeight: '700',
    color: colors.onAccent,
  },
  buttonTextMd: {
    ...typography.body,
    fontWeight: '600',
  },
  buttonTextSecondary: {
    color: colors.text,
  },
  buttonTextGhost: {
    color: colors.brand,
  },
  card: {
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  cardBrand: {
    backgroundColor: colors.brandSoft,
    borderColor: colors.brandBorder,
  },
  cardSage: {
    backgroundColor: colors.sageSoft,
    borderColor: colors.sageBorder,
  },
  cardMuted: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
  },
  badgeBrand: {
    backgroundColor: colors.brandSoft,
  },
  badgeSage: {
    backgroundColor: colors.sageSoft,
  },
  badgeWarning: {
    backgroundColor: colors.warningSoft,
  },
  badgeDanger: {
    backgroundColor: colors.dangerSoft,
  },
  badgeText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  badgeTextBrand: {
    color: colors.brandDark,
  },
  badgeTextSage: {
    color: colors.sageDark,
  },
  badgeTextWarning: {
    color: colors.warning,
  },
  badgeTextDanger: {
    color: colors.danger,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  checkboxBrand: {
    backgroundColor: colors.surface,
    borderColor: colors.brand,
    borderWidth: 2,
  },
  checkboxSage: {
    backgroundColor: colors.surface,
    borderColor: colors.sage,
    borderWidth: 2,
  },
  checkmark: {
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 16,
  },
  checkmarkBrand: {
    color: colors.brand,
  },
  checkmarkSage: {
    color: colors.sage,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  sectionHeaderText: {
    flex: 1,
    gap: spacing.xs,
  },
  sectionTitle: {
    ...typography.h2,
    color: colors.text,
  },
  sectionHint: {
    ...typography.caption,
    color: colors.muted,
  },
  banner: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  bannerWarning: {
    backgroundColor: colors.warningSoft,
    borderColor: colors.warningBorder,
  },
  bannerError: {
    backgroundColor: colors.dangerSoft,
    borderColor: colors.dangerBorder,
  },
  bannerSuccess: {
    backgroundColor: colors.sageSoft,
    borderColor: colors.sageBorder,
  },
  bannerTitle: {
    ...typography.h3,
    color: colors.text,
  },
  bannerTitleWarning: {
    color: colors.warning,
  },
  bannerTitleError: {
    color: colors.danger,
  },
  bannerTitleSuccess: {
    color: colors.sageDark,
  },
  bannerMessage: {
    ...typography.body,
    color: colors.textSecondary,
  },
  bannerAction: {
    marginTop: spacing.sm,
    alignSelf: 'flex-start',
  },
  skeleton: {
    backgroundColor: colors.surfaceMuted,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    backgroundColor: colors.bg,
  },
  emptyCard: {
    width: '100%',
    maxWidth: 360,
    gap: spacing.sm,
  },
  emptyOverline: {
    ...typography.overline,
    color: colors.muted,
  },
  emptyTitle: {
    ...typography.h1,
    color: colors.text,
  },
  emptyMessage: {
    ...typography.body,
    color: colors.textSecondary,
  },
  emptyAction: {
    marginTop: spacing.sm,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.sm,
  },
});
