import * as grpc from "@grpc/grpc-js";
import * as protoLoader from "@grpc/proto-loader";

const PROTO_PATH = "./proto/order.proto";
const packageDef = protoLoader.loadSync(PROTO_PATH, { keepCase: true, longs: String, enums: String, defaults: true, oneofs: true });
const proto = grpc.loadPackageDefinition(packageDef).order;

const PAYMENT_HOST = process.env.PAYMENT_HOST || "localhost";
const PAYMENT_PORT = process.env.PAYMENT_PORT || "50052";
const GRPC_PORT = process.env.GRPC_PORT || "50051";

const paymentClient = new proto.PaymentService(`${PAYMENT_HOST}:${PAYMENT_PORT}`, grpc.credentials.createInsecure());

function CreateOrder(call, callback) {
  const req = call.request;
  console.log(`[order] CreateOrder received:`, req);

  // Forward to PaymentService synchronously via gRPC
  paymentClient.ProcessPayment(req, (err, res) => {
    if (err) {
      console.error("[order] payment error:", err.message);
      return callback(null, { status: "FAILED", message: "Payment error" });
    }
    console.log(`[order] Payment result: ${res.status} - ${res.message}`);
    callback(null, { status: res.status, message: `Order ${req.order_id}: ${res.message}` });
  });
}

function main() {
  const server = new grpc.Server();
  server.addService(proto.OrderService.service, { CreateOrder });
  server.bindAsync(`0.0.0.0:${GRPC_PORT}`, grpc.ServerCredentials.createInsecure(), () => {
    console.log(`[order] gRPC listening on ${GRPC_PORT}`);
    server.start();
  });
}

main();
