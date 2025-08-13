import amqp from "amqplib";

export async function publishPaymentEvent(url, queue, event) {
  const conn = await amqp.connect(url);
  try {
    const ch = await conn.createChannel();
    await ch.assertQueue(queue, { durable: true });
    const msg = JSON.stringify(event);
    ch.sendToQueue(queue, Buffer.from(msg), { persistent: true });
    console.log(`[payment] Published to '${queue}': ${msg}`);
    await ch.close();
  } finally {
    await conn.close();
  }
}
