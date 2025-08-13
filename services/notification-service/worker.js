import amqp from "amqplib";

const RABBITMQ_URL = process.env.RABBITMQ_URL || "amqp://guest:guest@localhost:5672";
const QUEUE = process.env.QUEUE_NAME || "payments";

async function start() {
  const conn = await amqp.connect(RABBITMQ_URL);
  const ch = await conn.createChannel();
  await ch.assertQueue(QUEUE, { durable: true });

  console.log(`[notify] Waiting for messages in '${QUEUE}'`);
  ch.consume(QUEUE, async (msg) => {
    if (!msg) return;
    const event = JSON.parse(msg.content.toString());
    if (event.event === "PaymentCompleted") {
      console.log(`[notify] Email sent to ${event.customer_email}: Your order ${event.order_id} is PAID.`);
    } else {
      console.log(`[notify] Email sent to ${event.customer_email}: Your order ${event.order_id} FAILED.`);
    }
    ch.ack(msg);
  });
}

start().catch((e) => {
  console.error("[notify] worker error:", e);
  process.exit(1);
});
