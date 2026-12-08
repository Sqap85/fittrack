import { useState } from 'react';
import { Alert, StyleSheet, Text } from 'react-native';
import { Link, router } from 'expo-router';
import { Button, Card, Field, Page } from '../../components/UI';
import { COLORS } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';

export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [again, setAgain] = useState('');
  const [busy, setBusy] = useState(false);
  const { register } = useAuth();

  async function submit() {
    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || !password) {
      Alert.alert('Bilgi gerekli', 'Tüm alanları doldurunuz.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Şifre çok kısa', 'Şifreniz en az 6 karakter olmalıdır.');
      return;
    }
    if (password !== again) {
      Alert.alert('Şifreler eşleşmiyor', 'Şifre alanlarını yeniden kontrol edin.');
      return;
    }
    setBusy(true);
    try {
      await register(name, email, password);
      router.replace('/dashboard');
    } catch (error) {
      Alert.alert('Kayıt başarısız', error.message || 'Hesap oluşturulamadı.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Page contentStyle={styles.page}>
      <Text style={styles.title}>FitTrack’e katıl</Text>
      <Text style={styles.subtitle}>Küçük adımlar, büyük ilerlemeler.</Text>
      <Card>
        <Field label="Ad Soyad" value={name} onChangeText={setName} autoComplete="name" />
        <Field label="E-posta adresi" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" />
        <Field label="Şifre (en az 6 karakter)" value={password} onChangeText={setPassword} secureTextEntry autoComplete="new-password" />
        <Field label="Şifreyi tekrar girin" value={again} onChangeText={setAgain} secureTextEntry />
        <Button title={busy ? 'Hesap oluşturuluyor...' : 'Hesap Oluştur'} onPress={submit} disabled={busy} />
      </Card>
      <Text style={styles.footer}>Zaten hesabın var mı? <Link href="/giris" style={styles.link}>Giriş Yap</Link></Text>
    </Page>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, justifyContent: 'center' },
  title: { color: COLORS.primary, fontSize: 28, fontWeight: '900' },
  subtitle: { color: COLORS.muted, marginVertical: 8 },
  footer: { color: COLORS.muted, textAlign: 'center' },
  link: { color: COLORS.accent, fontWeight: '800' },
});
