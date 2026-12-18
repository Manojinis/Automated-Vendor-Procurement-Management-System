import 'dotenv/config';
import { DatabaseSync } from 'node:sqlite';
import { randomUUID } from 'node:crypto';
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const file = process.env.SQLITE_PATH || fileURLToPath(new URL('./data/procurement.sqlite', import.meta.url));
mkdirSync(dirname(file), { recursive: true });
export const db = new DatabaseSync(file);
db.exec('PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;');
db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
export const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").all().map(row => row.name);
const links = { supplierId: 'Supplier', purchaseOrderId: 'PurchaseOrder', purchaseRequestId: 'PurchaseRequest', quotationId: 'Quotation' };

function matches(row, filter) {
  return Object.entries(filter).every(([key, value]) => {
    if (key === '$or') return value.some(option => matches(row, option));
    if (value?.$in) return value.$in.includes(row[key]);
    if (value && Object.hasOwn(value, '$ne')) return row[key] !== value.$ne;
    return row[key] === value;
  });
}

class Selection {
  constructor(rows, single) {
    this.rows = rows;
    this.single = single;
  }
  sort(keys) {
    this.rows.sort((a, b) => {
      for (const [key, direction] of Object.entries(keys)) {
        if (a[key] < b[key]) return -direction;
        if (a[key] > b[key]) return direction;
      }
      return 0;
    });
    return this;
  }
  limit(count) {
    this.rows = this.rows.slice(0, count);
    return this;
  }
  populate(field, projection) {
    const path = field.path || field;
    const selected = field.select || projection;
    for (const row of this.rows) {
      const related = model(links[path]).lookup(row[path]);
      row[path] = related && selected ? Object.fromEntries(['_id', ...selected.split(' ')].map(key => [key, related[key]])) : related;
    }
    return this;
  }
  then(resolve, reject) {
    return Promise.resolve(this.single ? this.rows[0] || null : this.rows).then(resolve, reject);
  }
}

const models = new Map();
export function model(table) {
  if (!tables.includes(table)) throw new Error('Unknown table');
  if (models.has(table)) return models.get(table);
  const columns = db.prepare('PRAGMA table_info(' + table + ')').all();
  const writable = columns.filter(c => !['_id','createdAt','updatedAt'].includes(c.name));
  function values(input) {
    return Object.fromEntries(writable.filter(c => input[c.name] !== undefined).map(c => {
      const value = input[c.name];
      if (c.notnull && (value === null || value === '')) throw new Error(c.name + ' is required');
      if (c.type === 'REAL' && value != null && !Number.isFinite(Number(value))) throw new Error(c.name + ' must be numeric');
      return [c.name, c.type === 'JSON' ? JSON.stringify(value) : value instanceof Date ? value.toISOString() : value];
    }));
  }
  function decode(row) {
    if (!row) return null;
    for (const c of columns) if (c.type === 'JSON') row[c.name] = JSON.parse(row[c.name]);
    return new Record(row);
  }
  class Record {
    constructor(data) { Object.assign(this, data); }
    toObject() { return { ...this }; }
    save() { return Record.create(this); }
    static create(input) {
      const now = new Date().toISOString();
      const data = { ...values(input), _id: randomUUID(), createdAt: now, updatedAt: now };
      const keys = Object.keys(data);
      db.prepare('INSERT INTO ' + table + ' (' + keys.join(',') + ') VALUES (' + keys.map(() => '?').join(',') + ')').run(...Object.values(data));
      return this.lookup(data._id);
    }
    static lookup(id) { return decode(db.prepare('SELECT * FROM ' + table + ' WHERE _id=?').get(id)); }
    static findById(id) { return new Selection([this.lookup(id)].filter(Boolean), true); }
    static find(filter = {}) { return new Selection(db.prepare('SELECT * FROM ' + table).all().map(decode).filter(row => matches(row, filter)), false); }
    static findOne(filter) { const result = this.find(filter); result.single = true; return result; }
    static countDocuments(filter) { return filter ? this.find(filter).rows.length : db.prepare('SELECT count(*) AS n FROM ' + table).get().n; }
    static insertMany(rows) { return rows.map(row => this.create(row)); }
    static findByIdAndUpdate(id, input) {
      const data = { ...values(input), updatedAt: new Date().toISOString() };
      db.prepare('UPDATE ' + table + ' SET ' + Object.keys(data).map(key => key + '=?').join(',') + ' WHERE _id=?').run(...Object.values(data), id);
      return this.lookup(id);
    }
    static findByIdAndDelete(id) {
      const row = this.lookup(id);
      db.prepare('DELETE FROM ' + table + ' WHERE _id=?').run(id);
      return row;
    }
    static findOneAndDelete(filter) {
      const row = this.find(filter).rows[0];
      return row && this.findByIdAndDelete(row._id);
    }
  }
  models.set(table, Record);
  return Record;
}
