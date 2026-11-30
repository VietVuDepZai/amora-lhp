const { configured } = require('./supabase');

async function broadcast(messages) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!configured || !url || !key) return false;

  try {
    const response = await fetch(`${url.replace(/\/+$/, '')}/realtime/v1/api/broadcast`, {
      method: 'POST',
      headers: {
        apikey: key,
        authorization: `Bearer ${key}`,
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        messages: messages.map(({ topic, event, payload }) => ({
          topic,
          event,
          payload,
          private: false
        }))
      }),
      signal: AbortSignal.timeout(2500)
    });

    if (!response.ok) {
      console.error(`Supabase Realtime broadcast failed (${response.status})`);
      return false;
    }
    return true;
  } catch (error) {
    console.error('Supabase Realtime broadcast failed:', error.message);
    return false;
  }
}

function orderUpdated(orderId, trackingTokenHash) {
  const messages = [{
    topic: 'orders:admin',
    event: 'order.updated',
    payload: { orderId }
  }];
  if (trackingTokenHash) {
    messages.push({
      topic: `order:${trackingTokenHash}`,
      event: 'order.updated',
      payload: { orderId }
    });
  }
  return broadcast(messages);
}

module.exports = { broadcast, orderUpdated };
