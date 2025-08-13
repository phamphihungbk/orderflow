import * as grpc from "@grpc/grpc-js";
import * as protoLoader from "@grpc/proto-loader";
import { publishPaymentEvent } from "./rabbitmq.js";

const PROTO_PATH = "./proto/order.proto";
const packageDef = protoLoader.loadSync(PROTO_PATH, { keepCase: true, longs: String, enums: String, defaults: true, oneofs: true });
const proto = grpc.loadPackageDefinition(packageDef).order;

const RABBITMQ_URL = process.env.RABBITMQ_URL || "amqp://guest:guest@localhost:5672";
const QUEUE = process.env.QUEUE_NAME || "payments";
const GRPC_PORT = process.env.GRPC_PORT || "50052";

// super dumb "payment" logic
function simulateCharge(amount) {
  // succeed for amounts <= 100; fail otherwise
  return amount <= 100;
}

async function ProcessPayment(call, callback) {
  const { order_id, amount, customer_email } = call.request;
  console.log(`[payment] Processing order ${order_id} for $${amount}`);

  const ok = simulateCharge(amount);

  const event = {
    event: ok ? "PaymentCompleted" : "PaymentFailed",
    order_id,
    amount,
    customer_email,
    timestamp: new Date().toISOString()
  };

  try {
    await publishPaymentEvent(RABBITMQ_URL, QUEUE, event);
    callback(null, { status: ok ? "PAID" : "FAILED", message: ok ? "Payment captured" : "Card declined" });
  } catch (e) {
    console.error("[payment] publish error:", e);
    callback(null, { status: "FAILED", message: "Broker publish error" });
  }
}

function main() {
  const server = new grpc.Server();
  server.addService(proto.PaymentService.service, { ProcessPayment });
  server.bindAsync(`0.0.0.0:${GRPC_PORT}`, grpc.ServerCredentials.createInsecure(), () => {
    console.log(`[payment] gRPC listening on ${GRPC_PORT}`);
    server.start();
  });
}

main();
