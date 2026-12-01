/**
 * Room behaviour, exercised through real WebSockets in workerd.
 *
 * These tests are the safety net for the whole games migration: every existing
 * game speaks the wire protocol asserted here, so a regression in this file is a
 * regression in every migrated game. They deliberately drive the PUBLIC surface
 * (connect, send frames, read frames) rather than poking at internals.
 */

import { SELF } from "cloudflare:test";
import { describe, expect, it } from "vitest";

/** Open a socket to a room and collect frames as they arrive. */
async function open(room = "main") {
  const res = await SELF.fetch(`https://game.test/ws/${room}`, {
    headers: { Upgrade: "websocket" },
  });
  expect(res.status).toBe(101);
  const ws = res.webSocket;
  if (!ws) throw new Error("no webSocket on the upgrade response");
  ws.accept();

  const frames: unknown[] = [];
  ws.addEventListener("message", (event: MessageEvent) => {
    const data = typeof event.data === "string" ? event.data : "";
    // Keepalive auto-responses are not protocol traffic.
    if (data === "__pong") return;
    try {
      frames.push(JSON.parse(data));
    } catch {
      frames.push(data);
    }
  });

  /** Wait for the next frame matching `pred` (frames can arrive out of step). */
  const next = async (pred: (f: any) => boolean, label: string) => {
    for (let i = 0; i < 100; i++) {
      const hit = frames.find(pred);
      if (hit) return hit as any;
      await scheduler.wait(10);
    }
    throw new Error(`timed out waiting for ${label}; got ${JSON.stringify(frames)}`);
  };

  return {
    ws,
    frames,
    next,
    send: (msg: unknown) => ws.send(JSON.stringify(msg)),
    state: () => next((f) => f?.type === "state", "a state frame"),
    error: () => next((f) => f?.type === "error", "an error frame"),
  };
}

/**
 * A fresh room name per call. Durable Object state persists across tests in the
 * pool, so reusing a literal name would inherit the previous test's seats and
 * make the suite order-dependent.
 */
let seq = 0;
function uniq(label: string): string {
  seq += 1;
  return `${label}-${seq}-${crypto.randomUUID().slice(0, 6)}`;
}


describe("TEAM-SCHLANGE room protocol", () => {
 it("rejects non-WebSocket traffic", async () => {
  expect((await SELF.fetch("https://game.test/ws")).status).toBe(426);
 });
 it("starts a solo game immediately and preserves it on reconnect", async () => {
  const room=uniq("solo");const a=await open(room);
  a.send({type:"join",playerId:"alice"});
  const first=await a.state();expect(first.status).toBe("playing");
  expect(first.meta.game).toBe("TEAM-SCHLANGE");expect(first.seats).toEqual(["alice"]);
  expect(first.view.body.length).toBe(3);
  a.frames.length=0;a.send({type:"action",action:{type:"step",dir:"right"}});
  expect((await a.state()).view.body[0]).toEqual({x:4,y:8});
  const reconnect=await open(room);reconnect.send({type:"join",playerId:"alice"});
  expect((await reconnect.state()).view.body[0]).toEqual({x:4,y:8});
  a.ws.close();reconnect.ws.close();
 });
 it("broadcasts a legal action to a spectator but rejects spectator input", async () => {
  const room=uniq("spectator");const a=await open(room);a.send({type:"join",playerId:"alice"});await a.state();
  const b=await open(room);b.send({type:"join",playerId:"bob"});const view=await b.state();
  expect(view.seats).toEqual(["alice"]);
  a.frames.length=0;b.frames.length=0;
  a.send({type:"action",action:{type:"step",dir:"right"}});
  expect((await a.state()).view.body[0]).toEqual((await b.state()).view.body[0]);
  b.frames.length=0;b.send({type:"action",action:{type:"step",dir:"down"}});
  expect((await b.error()).error).toBe("spectators cannot act");
  b.frames.length=0;b.send({type:"reset"});expect((await b.error()).error).toBe("spectators cannot reset");
  a.ws.close();b.ws.close();
 });
 it("rejects reversals and malformed actions without changing the board",async()=>{
  const a=await open(uniq("invalid"));a.send({type:"join",playerId:"alice"});await a.state();
  a.send({type:"action",action:{type:"step",dir:"left"}});expect((await a.error()).error).toMatch(/Umdrehen/);
  a.frames.length=0;a.send({type:"action",action:{type:"step",dir:"diagonal"}});expect((await a.error()).error).toMatch(/Richtung/);
  a.frames.length=0;a.send({type:"action",action:{type:"step",dir:"right"}});expect((await a.state()).view.tick).toBe(1);
  a.ws.close();
 });
 it("records collision, refuses further actions and resets cleanly",async()=>{
  const a=await open(uniq("end"));a.send({type:"join",playerId:"alice"});await a.state();
  for(let i=0;i<9;i++){a.frames.length=0;a.send({type:"action",action:{type:"step",dir:"up"}});await a.state();}
  const over=await a.state();expect(over.status).toBe("over");expect(over.view.reason).toBe("wall");
  a.frames.length=0;a.send({type:"action",action:{type:"step",dir:"right"}});expect((await a.error()).error).toBe("game is not in progress");
  a.frames.length=0;a.send({type:"reset"});const fresh=await a.state();
  expect(fresh.status).toBe("playing");expect(fresh.view.tick).toBe(0);expect(fresh.view.score).toBe(0);
  a.ws.close();
 });
 it("requires a join and isolates distinct rooms",async()=>{
  const a=await open(uniq("first"));a.send({type:"action",action:{type:"step",dir:"up"}});expect((await a.error()).error).toBe("join first");
  a.send({type:"join",playerId:"alice"});await a.state();a.frames.length=0;
  a.send({type:"action",action:{type:"step",dir:"right"}});await a.state();
  const b=await open(uniq("second"));b.send({type:"join",playerId:"alice"});
  expect((await b.state()).view.tick).toBe(0);a.ws.close();b.ws.close();
 });
});
