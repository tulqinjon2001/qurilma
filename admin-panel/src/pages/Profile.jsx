import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { auth } from '../api';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [emailStep, setEmailStep] = useState(1);
  const [newEmail, setNewEmail] = useState('');
  const [code, setCode] = useState('');
  const [emailLoading, setEmailLoading] = useState(false);
  const [emailSuccess, setEmailSuccess] = useState('');
  const [emailError, setEmailError] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const handleSendCode = async (e) => {
    e.preventDefault();
    setEmailError('');
    setEmailSuccess('');
    if (!newEmail.trim()) return setEmailError('Yangi email kiriting');
    setEmailLoading(true);
    try {
      await auth.sendEmailCode(newEmail.trim());
      setEmailSuccess('Kod amaldagi emailga yuborildi. Xabarni tekshiring.');
      setEmailStep(2);
    } catch (err) {
      setEmailError(err.message);
    } finally {
      setEmailLoading(false);
    }
  };

  const handleUpdateEmail = async (e) => {
    e.preventDefault();
    setEmailError('');
    setEmailSuccess('');
    if (!code.trim()) return setEmailError('Kodni kiriting');
    setEmailLoading(true);
    try {
      const updated = await auth.updateEmail(newEmail.trim(), code.trim());
      updateUser(updated);
      setEmailSuccess('Email yangilandi');
      setEmailStep(1);
      setNewEmail('');
      setCode('');
    } catch (err) {
      setEmailError(err.message);
    } finally {
      setEmailLoading(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');
    if (!currentPassword || !newPassword) return setPasswordError('Barcha maydonlarni to\'ldiring');
    if (newPassword.length < 6) return setPasswordError('Yangi parol kamida 6 ta belgidan iborat bo\'lishi kerak');
    setPasswordLoading(true);
    try {
      await auth.updatePassword(currentPassword, newPassword);
      setPasswordSuccess('Parol yangilandi');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      setPasswordError(err.message);
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Profilni tahrirlash</h1>

      <div className="max-w-md space-y-8">
        {/* Email o'zgartirish */}
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="font-semibold mb-4">Email o'zgartirish</h2>
          <p className="text-slate-600 text-sm mb-4">Amaldagi email: {user?.email}</p>
          {emailStep === 1 ? (
            <form onSubmit={handleSendCode} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Yangi email</label>
                <input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  placeholder="yangi@email.com"
                  required
                />
              </div>
              {emailError && <p className="text-red-500 text-sm">{emailError}</p>}
              {emailSuccess && <p className="text-emerald-600 text-sm">{emailSuccess}</p>}
              <button
                type="submit"
                disabled={emailLoading}
                className="py-2 px-4 bg-violet-600 text-white rounded-lg hover:bg-violet-700 disabled:opacity-50"
              >
                {emailLoading ? 'Yuborilmoqda...' : 'Kod yuborish'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleUpdateEmail} className="space-y-4">
              <p className="text-sm text-slate-600">
                {newEmail} uchun kod <strong>{user?.email}</strong> ga yuborildi. Kodni kiriting.
              </p>
              <div>
                <label className="block text-sm font-medium mb-1">Kod</label>
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  placeholder="123456"
                  maxLength={6}
                />
              </div>
              {emailError && <p className="text-red-500 text-sm">{emailError}</p>}
              {emailSuccess && <p className="text-emerald-600 text-sm">{emailSuccess}</p>}
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={emailLoading}
                  className="py-2 px-4 bg-violet-600 text-white rounded-lg hover:bg-violet-700 disabled:opacity-50"
                >
                  {emailLoading ? 'Saqlanmoqda...' : 'Tasdiqlash'}
                </button>
                <button
                  type="button"
                  onClick={() => { setEmailStep(1); setCode(''); setEmailError(''); setEmailSuccess(''); }}
                  className="py-2 px-4 border rounded-lg"
                >
                  Bekor
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Parol o'zgartirish */}
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="font-semibold mb-4">Parol o'zgartirish</h2>
          <form onSubmit={handleUpdatePassword} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Joriy parol</label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Yangi parol</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2"
                minLength={6}
                required
              />
            </div>
            {passwordError && <p className="text-red-500 text-sm">{passwordError}</p>}
            {passwordSuccess && <p className="text-emerald-600 text-sm">{passwordSuccess}</p>}
            <button
              type="submit"
              disabled={passwordLoading}
              className="py-2 px-4 bg-violet-600 text-white rounded-lg hover:bg-violet-700 disabled:opacity-50"
            >
              {passwordLoading ? 'Saqlanmoqda...' : 'Parolni yangilash'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
