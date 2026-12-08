import { ActivityIndicator, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { COLORS, SPACING } from '../constants/theme';

export function Page({ children, scroll = true, contentStyle, ...props }) {
  const Content = scroll ? ScrollView : View;
  return (
    <SafeAreaView style={styles.safe} {...props}>
      <StatusBar style="dark" />
      <Content
        style={scroll ? undefined : styles.flex}
        contentContainerStyle={[styles.content, contentStyle]}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </Content>
    </SafeAreaView>
  );
}

export function Header({ title, subtitle, right }) {
  return (
    <View style={styles.header}>
      <View style={styles.headerCopy}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  );
}

export function Card({ children, style }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Button({ title, onPress, variant = 'primary', disabled = false, style }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        variant === 'secondary' && styles.buttonSecondary,
        variant === 'danger' && styles.buttonDanger,
        disabled && styles.buttonDisabled,
        pressed && !disabled && styles.buttonPressed,
        style,
      ]}
    >
      <Text style={[styles.buttonText, variant === 'secondary' && styles.buttonSecondaryText]}>
        {title}
      </Text>
    </Pressable>
  );
}

export function Field({ label, value, onChangeText, style, ...props }) {
  return (
    <View style={style}>
      {label ? <Text style={styles.fieldLabel}>{label}</Text> : null}
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        placeholderTextColor={COLORS.muted}
        style={styles.input}
        {...props}
      />
    </View>
  );
}

export function Loading({ message = 'Yükleniyor...' }) {
  return (
    <View style={styles.loading}>
      <ActivityIndicator color={COLORS.primary} />
      <Text style={styles.subtitle}>{message}</Text>
    </View>
  );
}

export function Notice({ children, tone = 'info' }) {
  return (
    <View style={[styles.notice, tone === 'error' && styles.noticeError]}>
      <Text style={[styles.noticeText, tone === 'error' && styles.noticeErrorText]}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  flex: { flex: 1 },
  content: { padding: SPACING.md, paddingBottom: 36, gap: SPACING.md },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: SPACING.sm },
  headerCopy: { flex: 1 },
  title: { color: COLORS.text, fontSize: 24, fontWeight: '800' },
  subtitle: { color: COLORS.muted, fontSize: 13, lineHeight: 19, marginTop: 4 },
  card: { padding: SPACING.md, borderRadius: 20, backgroundColor: COLORS.surface, borderColor: COLORS.border, borderWidth: StyleSheet.hairlineWidth, gap: SPACING.sm },
  button: { minHeight: 48, borderRadius: 14, paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.primary },
  buttonSecondary: { backgroundColor: COLORS.lavender },
  buttonDanger: { backgroundColor: COLORS.danger },
  buttonDisabled: { opacity: 0.55 },
  buttonPressed: { opacity: 0.82 },
  buttonText: { color: COLORS.white, fontSize: 15, fontWeight: '800' },
  buttonSecondaryText: { color: COLORS.text },
  fieldLabel: { color: COLORS.text, fontSize: 13, fontWeight: '700', marginBottom: 7 },
  input: { minHeight: 48, borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, paddingHorizontal: 13, color: COLORS.text, backgroundColor: COLORS.surface, fontSize: 15 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACING.xl, gap: SPACING.sm },
  notice: { backgroundColor: COLORS.blue, padding: 12, borderRadius: 12 },
  noticeError: { backgroundColor: COLORS.rose },
  noticeText: { color: COLORS.secondary, fontSize: 13, lineHeight: 18 },
  noticeErrorText: { color: COLORS.danger },
});
