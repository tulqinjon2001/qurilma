import { useState, useEffect } from 'react';
import { admin } from '../api';

export default function Settings() {
  const [telegramToken, setTelegramToken] = useState('');
  const [telegramChatId, setTelegramChatId] = useState('');
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    admin
      .settings()
      .then((s) => setTelegramChatId(s.telegram_chat_id || ''));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSaved(false);
    try {
      await admin.updateSettings({
        telegram_bot_token: telegramToken || undefined,
        telegram_chat_id: telegramChatId || undefined,
      });
      setSaved(true);
      setTelegramToken('');
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Sozlamalar</h1>
      <div className="max-w-lg bg-white rounded-xl shadow p-6">
        <h2 className="text-lg font-semibold mb-4">Telegram xabarnomasi</h2>
        <p className="text-slate-600 text-sm mb-4">
          Mijoz buyurtma berganda sizga Telegram orqali xabar yuboriladi. @BotFather dan bot yaratib, token va Chat ID
          ni kiriting.
        </p>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Bot Token</label>
            <input
              type="password"
              value={telegramToken}
              onChange={(e) => setTelegramToken(e.target.value)}
              placeholder="Yangi token kiritsangiz saqlanadi"
              className="w-full border border-slate-300 rounded-lg px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Chat ID</label>
            <input
              type="text"
              value={telegramChatId}
              onChange={(e) => setTelegramChatId(e.target.value)}
              placeholder="123456789"
              className="w-full border border-slate-300 rounded-lg px-3 py-2"
            />
          </div>
          {saved && <p className="text-emerald-600 text-sm">Saqlandi</p>}
          <button
            type="submit"
            disabled={loading}
            className="py-2 px-4 bg-violet-600 text-white rounded-lg hover:bg-violet-700 disabled:opacity-50"
          >
            Saqlash
          </button>
        </form>
      </div>
    </div>
  );
}
