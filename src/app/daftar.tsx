import { router } from 'expo-router';
import { createUserWithEmailAndPassword, sendEmailVerification, signOut } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { AuthLayout, ErrorText, GMAIL_PATTERN, LabeledInput, PasswordToggle, PrimaryButton } from '../components/auth';
import { auth, authErrorMessage, db } from '../firebase';

export default function DaftarScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const backToLogin = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const handleSubmit = async () => {
    if (!name.trim() || !email.trim() || !password || !confirm) {
      setError('Semua kolom wajib diisi.');
      return;
    }
    if (!GMAIL_PATTERN.test(email.trim())) {
      setError('Gunakan alamat email @gmail.com.');
      return;
    }
    if (password.length < 6) {
      setError('Password minimal 6 karakter.');
      return;
    }
    if (password !== confirm) {
      setError('Konfirmasi password tidak sama.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const { user } = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await setDoc(doc(db, 'users', user.uid), { name: name.trim(), level: 'Pelajar', detail: '' });
      await sendEmailVerification(user);
      await signOut(auth);
      router.replace({ pathname: '/', params: { verify: '1' } });
    } catch (e) {
      setError(authErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Buat akun baru"
      subtitle="Daftar pakai email @gmail.com, lalu verifikasi lewat link di email."
      onBack={backToLogin}
    >
      <LabeledInput label="Nama lengkap" autoCapitalize="words" value={name} onChangeText={setName} />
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
      <LabeledInput label="Ulangi password" secureTextEntry={!showPassword} value={confirm} onChangeText={setConfirm} />

      <ErrorText message={error} />
      <PrimaryButton label={loading ? 'Memproses...' : 'Daftar'} onPress={handleSubmit} disabled={loading} />

      <View className="mt-6 flex-row flex-wrap justify-center">
        <Text className="text-slate-600">Sudah punya akun? </Text>
        <TouchableOpacity onPress={backToLogin} hitSlop={12}>
          <Text className="font-semibold text-blue-700">Masuk di sini</Text>
        </TouchableOpacity>
      </View>
    </AuthLayout>
  );
}
