'use strict';
/*
 * Leitor de notificações do Windows SEM precisar de instalação MSIX nem .NET.
 *
 * O Windows grava cada notificação (toast) no banco SQLite local
 *   %LOCALAPPDATA%\Microsoft\Windows\Notifications\wpndatabase.db
 * (as mais recentes ficam no arquivo -wal ao lado). Este módulo lê esses arquivos
 * em modo somente leitura, com um leitor SQLite mínimo (sem dependências nativas),
 * e avisa quando aparece uma notificação nova.
 *
 * Só lê. Nunca escreve no banco e não grava o conteúdo das mensagens em log.
 */
const fs = require('node:fs');
const path = require('node:path');

/* ------------------------------------------------------------------ SQLite */

function readVarint(buf, pos) {
  let value = 0;
  for (let i = 0; i < 8; i++) {
    const byte = buf[pos + i];
    value = value * 128 + (byte & 0x7f);
    if (!(byte & 0x80)) return [value, i + 1];
  }
  return [value * 256 + buf[pos + 8], 9];
}

function decodeText(bytes, encoding) {
  if (encoding === 2) return Buffer.from(bytes).toString('utf16le');
  if (encoding === 3) return Buffer.from(bytes).swap16().toString('utf16le');
  return Buffer.from(bytes).toString('utf8');
}

function decodeRecord(payload, encoding) {
  const [headerSize, first] = readVarint(payload, 0);
  const types = [];
  for (let pos = first; pos < headerSize; ) {
    const [type, used] = readVarint(payload, pos);
    types.push(type);
    pos += used;
  }
  const values = [];
  let pos = headerSize;
  for (const type of types) {
    switch (type) {
      case 0:
        values.push(null);
        break;
      case 1:
        values.push(payload.readInt8(pos));
        pos += 1;
        break;
      case 2:
        values.push(payload.readInt16BE(pos));
        pos += 2;
        break;
      case 3:
        values.push(payload.readIntBE(pos, 3));
        pos += 3;
        break;
      case 4:
        values.push(payload.readInt32BE(pos));
        pos += 4;
        break;
      case 5:
        values.push(payload.readIntBE(pos, 6));
        pos += 6;
        break;
      case 6:
        values.push(Number(payload.readBigInt64BE(pos)));
        pos += 8;
        break;
      case 7:
        values.push(payload.readDoubleBE(pos));
        pos += 8;
        break;
      case 8:
        values.push(0);
        break;
      case 9:
        values.push(1);
        break;
      default: {
        if (type < 12) throw new Error('Tipo de coluna SQLite inválido.');
        const length = type % 2 === 0 ? (type - 12) / 2 : (type - 13) / 2;
        const bytes = payload.subarray(pos, pos + length);
        values.push(type % 2 === 0 ? Buffer.from(bytes) : decodeText(bytes, encoding));
        pos += length;
      }
    }
  }
  return values;
}

function splitTopLevel(text) {
  const parts = [];
  let depth = 0;
  let current = '';
  for (const char of text) {
    if (char === '(') depth++;
    if (char === ')') depth--;
    if (char === ',' && depth === 0) {
      parts.push(current);
      current = '';
    } else current += char;
  }
  if (current.trim()) parts.push(current);
  return parts;
}

function columnNames(createSql) {
  const open = createSql.indexOf('(');
  const close = createSql.lastIndexOf(')');
  if (open < 0 || close < open) return [];
  return splitTopLevel(createSql.slice(open + 1, close))
    .map((part) => part.trim())
    .filter((part) => part && !/^(primary|unique|check|foreign|constraint)\b/i.test(part))
    .map((part) => part.split(/\s+/)[0].replace(/^["'`[]|["'`\]]$/g, ''));
}

/** Foto do banco (arquivo principal + WAL) em memória. */
class SqliteSnapshot {
  constructor(dbBuffer, walBuffer = null) {
    if (dbBuffer.length < 100 || dbBuffer.toString('latin1', 0, 15) !== 'SQLite format 3')
      throw new Error('O arquivo não é um banco SQLite.');
    const rawPageSize = dbBuffer.readUInt16BE(16);
    this.pageSize = rawPageSize === 1 ? 65536 : rawPageSize;
    this.usable = this.pageSize - dbBuffer[20];
    this.encoding = dbBuffer.readUInt32BE(56) || 1;
    this.db = dbBuffer;
    this.wal = null;
    this.walPages = new Map();
    if (walBuffer && walBuffer.length >= 32) this.#loadWal(walBuffer);
  }

  #loadWal(wal) {
    const magic = wal.readUInt32BE(0);
    if ((magic !== 0x377f0682 && magic !== 0x377f0683) || wal.readUInt32BE(8) !== this.pageSize)
      return;
    const salt1 = wal.readUInt32BE(16);
    const salt2 = wal.readUInt32BE(20);
    const frameSize = 24 + this.pageSize;
    let pending = new Map();
    for (let offset = 32; offset + frameSize <= wal.length; offset += frameSize) {
      if (wal.readUInt32BE(offset + 8) !== salt1 || wal.readUInt32BE(offset + 12) !== salt2) break;
      pending.set(wal.readUInt32BE(offset), offset + 24);
      if (wal.readUInt32BE(offset + 4) !== 0) {
        // quadro de commit: tudo até aqui é válido
        for (const [page, where] of pending) this.walPages.set(page, where);
        pending = new Map();
      }
    }
    this.wal = wal;
  }

  page(number) {
    const fromWal = this.walPages.get(number);
    if (fromWal !== undefined) return this.wal.subarray(fromWal, fromWal + this.pageSize);
    const start = (number - 1) * this.pageSize;
    if (number < 1 || start + this.pageSize > this.db.length)
      throw new Error(`Página ${number} fora do arquivo.`);
    return this.db.subarray(start, start + this.pageSize);
  }

  #payload(page, pos) {
    const [size, a] = readVarint(page, pos);
    const [rowid, b] = readVarint(page, pos + a);
    const start = pos + a + b;
    const maxLocal = this.usable - 35;
    if (size <= maxLocal) return { rowid, payload: page.subarray(start, start + size) };
    const minLocal = Math.floor(((this.usable - 12) * 32) / 255) - 23;
    const spill = minLocal + ((size - minLocal) % (this.usable - 4));
    const local = spill <= maxLocal ? spill : minLocal;
    const parts = [page.subarray(start, start + local)];
    let next = page.readUInt32BE(start + local);
    let remaining = size - local;
    for (let guard = 0; remaining > 0 && next && guard < 100000; guard++) {
      const overflow = this.page(next);
      next = overflow.readUInt32BE(0);
      const take = Math.min(remaining, this.usable - 4);
      parts.push(overflow.subarray(4, 4 + take));
      remaining -= take;
    }
    return { rowid, payload: Buffer.concat(parts) };
  }

  *#walk(number, depth = 0) {
    if (depth > 40) throw new Error('Árvore SQLite profunda demais.');
    const page = this.page(number);
    const base = number === 1 ? 100 : 0;
    const type = page[base];
    const cells = page.readUInt16BE(base + 3);
    if (type === 0x0d) {
      for (let i = 0; i < cells; i++) {
        const { rowid, payload } = this.#payload(page, page.readUInt16BE(base + 8 + 2 * i));
        yield { rowid, values: decodeRecord(payload, this.encoding) };
      }
    } else if (type === 0x05) {
      for (let i = 0; i < cells; i++) {
        const cell = page.readUInt16BE(base + 12 + 2 * i);
        yield* this.#walk(page.readUInt32BE(cell), depth + 1);
      }
      yield* this.#walk(page.readUInt32BE(base + 8), depth + 1);
    } else throw new Error(`Página SQLite inesperada (tipo ${type}).`);
  }

  /** Linhas da tabela como objetos { coluna: valor }, mais `rowid`. */
  table(name) {
    let root = 0;
    let sql = '';
    for (const row of this.#walk(1)) {
      const [kind, , tableName, rootPage, createSql] = row.values;
      if (kind === 'table' && String(tableName).toLowerCase() === name.toLowerCase()) {
        root = rootPage;
        sql = createSql || '';
        break;
      }
    }
    if (!root) throw new Error(`Tabela ${name} não encontrada.`);
    const columns = columnNames(sql);
    const rows = [];
    for (const row of this.#walk(root)) {
      const object = { rowid: row.rowid };
      columns.forEach((column, index) => {
        object[column] = row.values[index] === undefined ? null : row.values[index];
      });
      // coluna INTEGER PRIMARY KEY é guardada como NULL; o valor real é o rowid
      if (object.Id === null || object.Id === undefined) object.Id = row.rowid;
      rows.push(object);
    }
    return rows;
  }
}

/* ------------------------------------------------------------------- Toast */

function decodeEntities(text) {
  return text
    .replace(/&#x([0-9a-f]+);/gi, (_m, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_m, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');
}

function payloadToXml(payload) {
  if (!Buffer.isBuffer(payload)) return typeof payload === 'string' ? payload : '';
  if (payload.length >= 2 && payload[0] === 0xff && payload[1] === 0xfe)
    return payload.subarray(2).toString('utf16le');
  if (payload.length >= 4 && payload[1] === 0 && payload[3] === 0)
    return payload.toString('utf16le');
  const start = payload[0] === 0xef && payload[1] === 0xbb && payload[2] === 0xbf ? 3 : 0;
  return payload.subarray(start).toString('utf8');
}

/** Extrai título, corpo e origem (atribuição) de um toast em XML. */
function parseToast(payload) {
  const xml = payloadToXml(payload);
  if (!/<toast[\s>]/i.test(xml)) return null;
  const texts = [];
  let attribution = '';
  for (const match of xml.matchAll(/<text\b([^>]*)>([\s\S]*?)<\/text>/gi)) {
    const value = decodeEntities(match[2]).replace(/\s+/g, ' ').trim();
    if (!value) continue;
    if (/placement\s*=\s*["']attribution["']/i.test(match[1])) attribution = value;
    else texts.push(value);
  }
  if (!texts.length) return null;
  return { title: texts[0], body: texts.slice(1).join(' '), attribution };
}

/* ------------------------------------------------------------------ Leitor */

function defaultDatabasePath() {
  const base = process.env.LOCALAPPDATA;
  return base ? path.join(base, 'Microsoft', 'Windows', 'Notifications', 'wpndatabase.db') : null;
}

class WindowsNotificationReader {
  /**
   * @param {{onNotification:(n:{source:string,title:string,body:string})=>void,
   *          onState:(s:{status:string,detail?:string})=>void,
   *          log?:(event:string, detail?:string)=>void,
   *          intervalMs?:number, databasePath?:string}} options
   */
  constructor({ onNotification, onState, log = () => {}, intervalMs = 1000, databasePath } = {}) {
    this.onNotification = onNotification;
    this.onState = onState;
    this.log = log;
    this.intervalMs = intervalMs;
    this.databasePath = databasePath || defaultDatabasePath();
    this.timer = null;
    this.lastId = 0;
    this.signature = '';
    this.handlers = new Map();
    this.failures = 0;
  }

  get running() {
    return this.timer !== null;
  }

  start() {
    if (this.timer) return;
    if (!this.databasePath || !fs.existsSync(this.databasePath)) {
      this.onState({
        status: 'error',
        detail: 'Não encontrei o banco de notificações do Windows.',
      });
      return;
    }
    try {
      this.#read(true);
    } catch (error) {
      this.log('reader-error', error.message);
      this.onState({
        status: 'error',
        detail: `Não consegui ler o banco de notificações. ${error.message}`,
      });
      return;
    }
    this.onState({ status: 'reading' });
    this.timer = setInterval(() => this.#tick(), this.intervalMs);
  }

  stop() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  #tick() {
    try {
      this.#read(false);
      this.failures = 0;
    } catch (error) {
      // o Windows pode estar gravando no momento da leitura: tenta de novo no próximo ciclo
      this.signature = '';
      if (++this.failures === 5) this.log('reader-error', error.message);
    }
  }

  #read(baseline) {
    const wal = `${this.databasePath}-wal`;
    const dbStat = fs.statSync(this.databasePath);
    const walStat = fs.existsSync(wal) ? fs.statSync(wal) : null;
    const signature = `${dbStat.mtimeMs}:${dbStat.size}:${walStat ? `${walStat.mtimeMs}:${walStat.size}` : '-'}`;
    if (!baseline && signature === this.signature) return;
    const snapshot = new SqliteSnapshot(
      fs.readFileSync(this.databasePath),
      walStat ? fs.readFileSync(wal) : null,
    );
    const notifications = snapshot.table('Notification');
    const handlerNames = new Map(
      snapshot.table('NotificationHandler').map((row) => [row.RecordId ?? row.rowid, row.PrimaryId]),
    );
    this.signature = signature;
    this.handlers = handlerNames;

    if (baseline) {
      this.lastId = notifications.reduce((max, row) => Math.max(max, Number(row.Id) || 0), 0);
      // Entrega as últimas notificações que ainda estão no banco como "não lidas" (sem alerta).
      const recent = notifications
        .sort((a, b) => Number(a.Id) - Number(b.Id))
        .slice(-15);
      for (const row of recent) {
        const toast = parseToast(row.Payload);
        if (!toast) continue;
        const handler = String(handlerNames.get(row.HandlerId) || '');
        this.onNotification({
          source: `${handler} ${toast.attribution}`.trim(),
          title: toast.title,
          body: toast.body,
          backlog: true,
        });
      }
      return;
    }
    const fresh = notifications
      .filter((row) => Number(row.Id) > this.lastId)
      .sort((a, b) => Number(a.Id) - Number(b.Id));
    for (const row of fresh) {
      this.lastId = Math.max(this.lastId, Number(row.Id));
      const toast = parseToast(row.Payload);
      if (!toast) continue;
      const handler = String(handlerNames.get(row.HandlerId) || '');
      this.onNotification({
        source: `${handler} ${toast.attribution}`.trim(),
        title: toast.title,
        body: toast.body,
      });
    }
  }
}

module.exports = { WindowsNotificationReader, SqliteSnapshot, parseToast, defaultDatabasePath };
