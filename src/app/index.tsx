import { router, useLocalSearchParams } from 'expo-router';
import { sendEmailVerification, signInWithEmailAndPassword } from 'firebase/auth';
import { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { AuthLayout, ErrorText, GMAIL_PATTERN, LabeledInput, PasswordToggle, PrimaryButton } from '../components/auth';
import { auth, authErrorMessage } from '../firebase';

export default function LoginScreen() {
  const { verify } = useLocalSearchParams<{ verify?: string }>();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(verify ? 'Link verifikasi sudah dikirim ke email kamu. Buka link itu, lalu masuk.' : '');
  const [unverified, setUnverified] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!email.trim() || !password) {
      setError('Email dan password wajib diisi.');
      return;
    }
    if (!GMAIL_PATTERN.test(email.trim())) {
      setError('Gunakan alamat email @gmail.com.');
      return;
    }
    setError('');
    setNotice('');
    setUnverified(false);
    setLoading(true);
    try {
      const { user } = await signInWithEmailAndPassword(auth, email.trim(), password);
      if (!user.emailVerified) {
        setUnverified(true);
        setError('Email belum diverifikasi. Buka link di Gmail kamu dulu.');
      }
    } catch (e) {
      setError(authErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  const resendLink = async () => {
    if (!auth.currentUser) return;
    try {
      await sendEmailVerification(auth.currentUser);
      setError('');
      setUnverified(false);
      setNotice('Link verifikasi baru sudah dikirim. Cek juga folder Spam.');
    } catch (e) {
      setError(authErrorMessage(e));
    }
  };

  return (
    <AuthLayout title="Masuk ke MathCode" subtitle="Lanjutkan latihan matematika dan coding kamu.">
      {notice ? (
        <View className="mb-4 rounded-lg bg-blue-50 px-3 py-2.5">
          <Text className="text-sm text-blue-800" accessibilityLiveRegion="polite">
            {notice}
          </Text>
        </View>
      ) : null}

      <LabeledInput
        label="Email (@gmail.com)"
        keyboardType="email-address"
        autoComplete="email"
        value={email}
        onChangeText={setEmail}
      />
      <LabeledInput label="Password" secureTextEntry={!showPassword} value={password} onChangeText={setPassword}>
        <PasswordToggle shown={showPassword} onToggle={() => setShowPassword((v) => !v)} />
      </LabeledInput>

      <ErrorText message={error} />
      {unverified ? (
        <TouchableOpacity accessibilityRole="button" onPress={resendLink} className="mb-4 h-11 items-center justify-center">
          <Text className="font-semibold text-blue-700">Kirim ulang link verifikasi</Text>
        </TouchableOpacity>
      ) : null}
      <PrimaryButton label={loading ? 'Memproses...' : 'Masuk'} onPress={handleSubmit} disabled={loading} />

      <View className="mt-6 flex-row flex-wrap justify-center">
        <Text className="text-slate-600">Belum punya akun? </Text>
        <TouchableOpacity onPress={() => router.push('/daftar')} hitSlop={12}>
          <Text className="font-semibold text-blue-700">Daftar di sini</Text>
        </TouchableOpacity>
      </View>
    </AuthLayout>
  );
}
