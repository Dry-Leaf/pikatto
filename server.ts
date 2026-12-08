import Fastify from "fastify"
import fastifyView from "@fastify/view"
import fastifyStatic from "@fastify/static"
import formBody from "@fastify/formbody"
import { Eta } from "eta"
import path from "node:path"
import { Database } from "bun:sqlite";

import { verifyPublicAddress } from './verification';

const db = new Database("database.db");
db.run("PRAGMA foreign_keys = ON");

const server = Fastify();
const eta = new Eta();

await server.register(fastifyView, {
  engine: {
    eta
  },
  templates: path.join(__dirname, "templates")
});

await server.register(fastifyStatic, {
  root: path.join(__dirname, 'static'),
});

await server.register(formBody);

server.get("/", (request, reply) => {
  return reply.view("index");
});

server.get("/view/:id", (request, reply) => {
  const { id } = request.params;

  const query = db.query("SELECT address FROM address_book WHERE pageID = ?1");
  const result = query.get(id);

  return reply.view("download", { publicAddress: result["address"] });
});

server.get("/upload", (request, reply) => {
  return reply.view("upload");
});

server.post("/upload_address", async (request, reply) => {
  const body = request.body;
  const result = await verifyPublicAddress(
    body["torrent_file_link"],
    body["autonomi_public_address"]
  );
  console.log(result);

  if (result === true) {
    db.run(
      "INSERT INTO address_book (address) VALUES (?)",
      [body["autonomi_public_address"]]
    );
  }

  return reply.send(result);
});

try {
  const address = await server.listen({ port: 3000 });
  console.log(`Server listening at ${address}`);
} catch (err) {
  console.error(err);
  process.exit(1);
}
