// Startpage auf Cloudflare: liefert die Seite aus und vermittelt Online-Schachpartien.
// Jede Partie ("Raum") ist ein eigenes Durable Object. Es merkt sich die Züge und leitet sie per WebSocket weiter.
import { DurableObject } from 'cloudflare:workers';

const ROOM_RE = /^\/api\/chess\/([A-Za-z0-9]{4,16})$/;
const UCI_RE = /^[a-h][1-8][a-h][1-8][qrbn]?$/;
const END_TYPES = ['mate', 'stalemate', 'material', 'repetition', 'fifty'];
const ROOM_TTL = 14 * 24 * 3600 * 1000;                 // Räume verfallen nach 14 Tagen ohne Aktivität

export class ChessRoom extends DurableObject {
  async game() {
    if (this.g === undefined) this.g = (await this.ctx.storage.get('g')) || null;
    return this.g;
  }
  async save() {
    this.g.t = Date.now();
    await this.ctx.storage.put('g', this.g);
    await this.ctx.storage.setAlarm(Date.now() + ROOM_TTL);
  }

  async fetch(request) {
    if (request.headers.get('Upgrade') !== 'websocket') return new Response('WebSocket erwartet', { status: 426 });
    if (this.ctx.getWebSockets().length >= 12) return new Response('Raum voll', { status: 429 });
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server);                    // Hibernation: kostet nichts, solange niemand zieht
    return new Response(null, { status: 101, webSocket: client });
  }

  colorOf(g, token) { return !g || !token ? 's' : g.w === token ? 'w' : g.b === token ? 'b' : 's'; }

  stateFor(ws, g, skip) {
    const a = ws.deserializeAttachment() || {};
    const online = { w: false, b: false };
    for (const o of this.ctx.getWebSockets()) {
      if (o === skip) continue;
      const c = this.colorOf(g, (o.deserializeAttachment() || {}).token);
      if (c !== 's') online[c] = true;
    }
    return JSON.stringify({ t: 'state', you: this.colorOf(g, a.token), moves: g.moves, result: g.result, game: g.game,
                            joined: { w: !!g.w, b: !!g.b }, online });
  }
  broadcast(skip) {
    for (const ws of this.ctx.getWebSockets()) {
      if (ws === skip) continue;
      try { ws.send(this.stateFor(ws, this.g, skip)); } catch {}
    }
  }

  async webSocketMessage(ws, raw) {
    if (typeof raw !== 'string' || raw.length > 500) return;
    let msg;
    try { msg = JSON.parse(raw); } catch { return; }
    const g = await this.game();

    if (msg.t === 'join') {
      const token = String(msg.token || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 40);
      if (token.length < 8) return;
      if (!g) {                                          // Wer den Raum zuerst betritt, wählt die Farbe
        const c = msg.color === 'w' || msg.color === 'b' ? msg.color : (Math.random() < 0.5 ? 'w' : 'b');
        this.g = { w: c === 'w' ? token : null, b: c === 'b' ? token : null, moves: [], result: null, game: 1 };
      } else if (g.w !== token && g.b !== token) {       // zweiter Spieler bekommt die freie Farbe, weitere schauen zu
        if (!g.w) g.w = token; else if (!g.b) g.b = token;
      }
      ws.serializeAttachment({ token });
      await this.save();
      this.broadcast();
      return;
    }
    if (!g) return;
    const you = this.colorOf(g, (ws.deserializeAttachment() || {}).token);
    if (you === 's') return;

    if (msg.t === 'move') {
      const turn = g.moves.length % 2 ? 'b' : 'w';
      if (you !== turn || g.result || msg.ply !== g.moves.length || !UCI_RE.test(String(msg.uci)) || msg.game !== g.game) {
        ws.send(this.stateFor(ws, g));                 // nicht dran / veraltet → aktuellen Stand schicken
        return;
      }
      g.moves.push(msg.uci);
      if (END_TYPES.includes(msg.end)) g.result = { type: msg.end, winner: msg.end === 'mate' ? you : null };
      await this.save();
      const out = JSON.stringify({ t: 'move', uci: msg.uci, ply: msg.ply, game: g.game });
      for (const o of this.ctx.getWebSockets()) if (o !== ws) { try { o.send(out); } catch {} }
      if (g.result) this.broadcast();
      return;
    }
    if (msg.t === 'resign' && !g.result && g.w && g.b) {
      g.result = { type: 'resign', winner: you === 'w' ? 'b' : 'w' };
      await this.save();
      this.broadcast();
      return;
    }
    if (msg.t === 'rematch' && g.result) {               // neue Partie, Farben getauscht
      Object.assign(g, { w: g.b, b: g.w, moves: [], result: null, game: g.game + 1 });
      await this.save();
      this.broadcast();
    }
  }

  async webSocketClose(ws, code) {
    try { ws.close(code === 1005 ? 1000 : code, 'bye'); } catch {}
    if (await this.game()) this.broadcast(ws);           // Gegner sieht "offline"
  }
  async webSocketError(ws) { if (await this.game()) this.broadcast(ws); }

  async alarm() { await this.ctx.storage.deleteAll(); this.g = null; }
}

export default {
  async fetch(request, env) {
    const m = new URL(request.url).pathname.match(ROOM_RE);
    if (m) return env.CHESS.get(env.CHESS.idFromName(m[1].toUpperCase())).fetch(request);
    return env.ASSETS.fetch(request);
  },
};
