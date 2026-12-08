import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { Link, router } from 'expo-router';
import { Button, Card, Field, Notice, Page } from '../../components/UI';
import { COLORS } from '../../constants/theme';
import { firebaseConfigured } from '../../config/firebase';
import { useAuth } from '../../context/AuthContext';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const { signIn, resetPassword } = useAuth();

  async function submit() {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || !password) {
      Alert.alert('Bilgi gerekli', 'E-posta ve şifrenizi giriniz.');
      return;
    }
    setBusy(true);
    try {
      await signIn(email, password);
      router.replace('/dashboard');
    } catch (error) {
      Alert.alert('Giriş başarısız', error.message || 'Bilgilerinizi kontrol edip tekrar deneyin.');
    } finally {
      setBusy(false);
    }
  }

  async function forgotPassword() {
    if (!email.trim()) {
      Alert.alert('E-posta gerekli', 'Şifre sıfırlama bağlantısı için e-posta adresinizi yazın.');
      return;
    }
    try {
      await resetPassword(email);
      Alert.alert('E-posta gönderildi', 'Şifre sıfırlama bağlantınızı kontrol edin.');
    } catch (error) {
      Alert.alert('İşlem tamamlanamadı', error.message);
    }
  }

  return (
    <Page contentStyle={styles.page}>
      <View style={styles.brand}>
        <Text style={styles.mark}>F</Text>
        <Text style={styles.name}>FitTrack</Text>
        <Text style={styles.tagline}>Hareket et. İlerle. İyi hisset.</Text>
      </View>
      <Card>
        <Text style={styles.heading}>Hoş geldin</Text>
        <Text style={styles.copy}>Aktivitelerini takip etmek için hesabına giriş yap.</Text>
        {!firebaseConfigured ? (
          <Notice>Yerel demo modu açık. Firebase eşitlemesi için proje ayarlarını ekleyin.</Notice>
        ) : null}
        <Field label="E-posta adresi" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" />
        <Field label="Şifre" value={password} onChangeText={setPassword} secureTextEntry autoComplete="password" />
        <Button title={busy ? 'Giriş yapılıyor...' : 'Giriş Yap'} onPress={submit} disabled={busy} />
        <Button title="Şifremi Unuttum" variant="secondary" onPress={forgotPassword} disabled={busy} />
      </Card>
      <Text style={styles.footer}>
        Hesabın yok mu? <Link href="/kayit" style={styles.link}>Kayıt Ol</Link>
      </Text>
    </Page>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, justifyContent: 'center' },
  brand: { alignItems: 'center', marginBottom: 26 },
  mark: { width: 62, height: 62, lineHeight: 62, textAlign: 'center', borderRadius: 22, overflow: 'hidden', backgroundColor: COLORS.primary, color: COLORS.white, fontSize: 35, fontWeight: '900' },
  name: { color: COLORS.primary, fontSize: 28, fontWeight: '900', marginTop: 10 },
  tagline: { color: COLORS.muted, marginTop: 3 },
  heading: { color: COLORS.text, fontSize: 22, fontWeight: '900' },
  copy: { color: COLORS.muted, marginBottom: 6 },
  footer: { color: COLORS.muted, textAlign: 'center', marginTop: 4 },
  link: { color: COLORS.accent, fontWeight: '800' },
});
