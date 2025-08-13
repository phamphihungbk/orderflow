import * as grpc from "@grpc/grpc-js";
import * as protoLoader from "@grpc/proto-loader";

const PROTO_PATH = "./proto/order.proto";
const packageDef = protoLoader.loadSync(PROTO_PATH, { keepCase: true, longs: String, enums: String, defaults: true, oneofs: true });
const proto = grpc.loadPackageDefinition(packageDef).order;

const ORDER_HOST = process.env.ORDER_HOST || "localhost";
const ORDER_PORT = process.env.ORDER_PORT || "50051";

const client = new proto.OrderService(`${ORDER_HOST}:${ORDER_PORT}`, grpc.credentials.createInsecure());

// try once with success, once with failure
async function call(order_id, amount, customer_email) {
  return new Promise((resolve) => {
    client.CreateOrder({ order_id, amount, customer_email }, (err, res) => {
      if (err) {
        console.error("Client error:", err.message);
      } else {
        console.log(`Client response for ${order_id}:`, res);
      }
      resolve();
    });
  });
}

(async () => {
  await call("A-1001", 49.99, "alice@example.com"); // success
  await call("A-1002", 250.00, "bob@example.com");  // failure
})();
