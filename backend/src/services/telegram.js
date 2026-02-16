import TelegramBot from 'node-telegram-bot-api';

export async function sendOrderNotification(order, items, user, token, chatId) {
  if (!token || !chatId) return;
  try {
    const bot = new TelegramBot(token, { polling: false });
    const itemsText = items.map(i => `• ${i.name} x${i.quantity} = $${Number(i.price * i.quantity).toFixed(2)}`).join('\n');
    const text = `
🛒 **Yangi buyurtma #${order.id}**

👤 Mijoz: ${user.full_name || user.email}
📞 Telefon: ${user.phone || '—'}

📍 Manzil: ${order.address}

📦 Mahsulotlar:
${itemsText}

💰 Jami: $${Number(order.total_amount).toFixed(2)}
📅 Sana: ${new Date(order.created_at).toLocaleString('uz-UZ')}
    `.trim();
    await bot.sendMessage(chatId, text, { parse_mode: 'Markdown' });
  } catch (err) {
    console.error('Telegram xabar xato:', err.message);
  }
}
