import { expect, test } from "vitest";
import { makeServer, makeServerWithMember } from "./helpers.ts";
import { Collections } from "../src/lib/collections.ts";

test.skip("regular members cannot create a channel", async () => {
  const { alice, bob, server } = await makeServerWithMember();

  await expect(
    bob.pb.collection(Collections.Channels).create({
      name: "Bob's Channel",
      server: server.id,
      type: "text",
    }),
  ).rejects.toMatchObject({ status: 400 });

  const channels = await alice.pb
    .collection(Collections.Channels)
    .getFullList(200, {
      filter: `server = "${server.id}"`,
    });

  expect(channels.length).toBe(1);
});

test.skip("regular members cannot update a channel", async () => {
  const { alice, bob, channel } = await makeServerWithMember();

  await expect(
    bob.pb.collection(Collections.Channels).update(channel.id, {
      name: "Bob's Channel",
    }),
  ).rejects.toMatchObject({ status: 404 });

  const general = await alice.pb
    .collection(Collections.Channels)
    .getOne(channel.id);

  expect(general.name).toBe(channel.name);
});

test.skip("regular members cannot delete a channel", async () => {
  const { alice, bob, server, channel } = await makeServerWithMember();

  await expect(
    bob.pb.collection(Collections.Channels).delete(channel.id),
  ).rejects.toMatchObject({ status: 404 });

  const channels = await alice.pb
    .collection(Collections.Channels)
    .getFullList(200, {
      filter: `server = "${server.id}"`,
    });

  expect(channels.length).toBe(1);
});

test("owner can create, update and delete a channel", async () => {
  const { alice, server } = await makeServerWithMember();

  const created = await alice.pb.collection(Collections.Channels).create({
    name: "Alice's Channel",
    server: server.id,
    type: "text",
  });

  expect(created.name).toBe("Alice's Channel");

  const updated = await alice.pb
    .collection(Collections.Channels)
    .update(created.id, { name: "Renamed" });

  expect(updated.name).toBe("Renamed");

  await alice.pb.collection(Collections.Channels).delete(created.id);

  await expect(
    alice.pb.collection(Collections.Channels).getOne(created.id),
  ).rejects.toMatchObject({ status: 404 });
});

test("owner cannot move a channel to another server", async () => {
  const { alice, channel } = await makeServerWithMember();
  const { server: other } = await makeServer(alice);

  await expect(
    alice.pb.collection(Collections.Channels).update(channel.id, {
      server: other.id,
    }),
  ).rejects.toMatchObject({ status: 404 });
});
