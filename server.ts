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
  const query = db.query(`SELECT pageId, filename, date(timestamp, 'unixepoch') as timestamp FROM address_book`);
  const addresses = query.all();

  //console.log(addresses);

  return reply.view("index", { addresses });
});

server.get("/view/:id", (request, reply) => {
  const { id } = request.params;

  const query = db.query("SELECT * FROM address_book WHERE pageID = ?1");
  const result = query.get(id);

  return reply.view("download", {
    publicAddress: result["address"],
    filename: result["filename"],
    manifestLink: result["manifestLink"]
  });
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
  //console.log(result);

  if (result !== false) {
    db.run(
      "INSERT INTO address_book (address, filename, timestamp, manifestLink) VALUES (?, ?, ?, ?)",
      body["autonomi_public_address"], result["filename"], result["timestamp"], result["manifest_link"]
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
