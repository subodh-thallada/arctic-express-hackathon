/**
 * Persistence: MongoDB when MONGODB_URI is set, otherwise an in-process map (tests, quick local runs).
 * Filters are flat equality matches; that is all the agency needs.
 */
import { MongoClient, type Collection as MongoCollection, type Db } from "mongodb";
import { config } from "./config";
import type { ActivityEvent, Brand, Drop, Finding, LedgerItem, Learning, Proposal, Setting, Signal, Trend, Watch } from "./types";

type Doc = { id: string };
export interface FindOptions<T> {
  sort?: keyof T & string;
  desc?: boolean;
  limit?: number;
}

export interface Repo<T extends Doc> {
  insert(doc: T): Promise<T>;
  upsert(doc: T): Promise<T>;
  get(id: string): Promise<T | null>;
  /** Several by id in one round trip, in the order asked; missing ones are left out. */
  getMany(ids: string[]): Promise<T[]>;
  update(id: string, patch: Partial<T>): Promise<T | null>;
  find(filter?: Partial<T>, opts?: FindOptions<T>): Promise<T[]>;
  findOne(filter: Partial<T>): Promise<T | null>;
  remove(id: string): Promise<void>;
}

class MemoryRepo<T extends Doc> implements Repo<T> {
  private rows = new Map<string, T>();
  async insert(doc: T) {
    if (this.rows.has(doc.id)) throw new Error(`duplicate id ${doc.id}`);
    this.rows.set(doc.id, structuredClone(doc));
    return doc;
  }
  async upsert(doc: T) {
    this.rows.set(doc.id, structuredClone(doc));
    return doc;
  }
  async get(id: string) {
    const r = this.rows.get(id);
    return r ? structuredClone(r) : null;
  }
  async getMany(ids: string[]) {
    return ids.map((id) => this.rows.get(id)).filter((r): r is T => Boolean(r)).map((r) => structuredClone(r));
  }
  async update(id: string, patch: Partial<T>) {
    const r = this.rows.get(id);
    if (!r) return null;
    const next = { ...r, ...structuredClone(patch) };
    this.rows.set(id, next);
    return structuredClone(next);
  }
  async find(filter: Partial<T> = {}, opts: FindOptions<T> = {}) {
    let out = [...this.rows.values()].filter((r) => matches(r, filter));
    if (opts.sort) {
      const k = opts.sort;
      out.sort((a, b) => cmp(a[k], b[k]) * (opts.desc ? -1 : 1));
    }
    if (opts.limit) out = out.slice(0, opts.limit);
    return out.map((r) => structuredClone(r));
  }
  async findOne(filter: Partial<T>) {
    return (await this.find(filter, { limit: 1 }))[0] ?? null;
  }
  async remove(id: string) {
    this.rows.delete(id);
  }
}

function matches<T>(row: T, filter: Partial<T>): boolean {
  return Object.entries(filter).every(([k, v]) => v === undefined || (row as Record<string, unknown>)[k] === v);
}

function cmp(a: unknown, b: unknown): number {
  if (a === b) return 0;
  if (a === undefined || a === null) return -1;
  if (b === undefined || b === null) return 1;
  return a < b ? -1 : 1;
}

class MongoRepo<T extends Doc> implements Repo<T> {
  constructor(private col: MongoCollection) {}
  private out(d: Record<string, unknown> | null): T | null {
    if (!d) return null;
    const { _id, ...rest } = d;
    return rest as unknown as T;
  }
  async insert(doc: T) {
    await this.col.insertOne({ _id: doc.id, ...doc } as never);
    return doc;
  }
  async upsert(doc: T) {
    await this.col.replaceOne({ _id: doc.id } as never, { ...doc } as never, { upsert: true });
    return doc;
  }
  async get(id: string) {
    return this.out(await this.col.findOne({ _id: id } as never));
  }
  async getMany(ids: string[]) {
    if (!ids.length) return [];
    const rows = (await this.col.find({ _id: { $in: ids } } as never).toArray()).map((d) => this.out(d)!) as T[];
    const byId = new Map(rows.map((r) => [r.id, r]));
    return ids.map((id) => byId.get(id)).filter((r): r is T => Boolean(r));
  }
  async update(id: string, patch: Partial<T>) {
    const clean = Object.fromEntries(Object.entries(patch).filter(([, v]) => v !== undefined));
    const r = await this.col.findOneAndUpdate({ _id: id } as never, { $set: clean }, { returnDocument: "after" });
    return this.out(r as Record<string, unknown> | null);
  }
  async find(filter: Partial<T> = {}, opts: FindOptions<T> = {}) {
    const clean = Object.fromEntries(Object.entries(filter).filter(([, v]) => v !== undefined));
    let cur = this.col.find(clean);
    if (opts.sort) cur = cur.sort({ [opts.sort]: opts.desc ? -1 : 1 });
    if (opts.limit) cur = cur.limit(opts.limit);
    return (await cur.toArray()).map((d) => this.out(d)!) as T[];
  }
  async findOne(filter: Partial<T>) {
    return (await this.find(filter, { limit: 1 }))[0] ?? null;
  }
  async remove(id: string) {
    await this.col.deleteOne({ _id: id } as never);
  }
}

export interface Store {
  kind: "mongo" | "memory";
  brands: Repo<Brand>;
  signals: Repo<Signal>;
  trends: Repo<Trend>;
  proposals: Repo<Proposal>;
  watches: Repo<Watch>;
  events: Repo<ActivityEvent>;
  settings: Repo<Setting>;
  learnings: Repo<Learning>;
  drops: Repo<Drop>;
  ledger: Repo<LedgerItem>;
  findings: Repo<Finding>;
  /** Webhook event ids already handled, so a redelivery is a no-op. */
  processed: Repo<{ id: string; at: string }>;
  close(): Promise<void>;
}

const NAMES = ["brands", "signals", "trends", "proposals", "watches", "events", "settings", "processed", "learnings", "drops", "ledger", "findings"] as const;

export function memoryStore(): Store {
  const repos = Object.fromEntries(NAMES.map((n) => [n, new MemoryRepo()])) as unknown as Omit<Store, "kind" | "close">;
  return { kind: "memory", ...repos, close: async () => {} };
}

export async function mongoStore(uri: string, dbName: string, prefix = ""): Promise<Store> {
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 10_000, ignoreUndefined: true });
  await client.connect();
  const db: Db = client.db(dbName);
  const col = (n: string) => db.collection(prefix + n);
  const repos = Object.fromEntries(NAMES.map((n) => [n, new MongoRepo(col(n))])) as unknown as Omit<Store, "kind" | "close">;
  // Indexes only speed things up; a database user without createIndex rights still gets a working store.
  await Promise.all([
    col("signals").createIndex({ brandId: 1, url: 1 }),
    col("signals").createIndex({ brandId: 1, observedAt: -1 }),
    col("proposals").createIndex({ brandId: 1, createdAt: -1 }),
    col("events").createIndex({ at: -1 }),
  ]).catch((err) => console.warn("[store] indexes not created:", (err as Error).message));
  return { kind: "mongo", ...repos, close: () => client.close() };
}

let _store: Store | null = null;

export async function openStore(): Promise<Store> {
  if (_store) return _store;
  _store = config.mongo.uri ? await mongoStore(config.mongo.uri, config.mongo.db, config.mongo.prefix) : memoryStore();
  return _store;
}

export function setStore(s: Store): void {
  _store = s;
}

export function store(): Store {
  if (!_store) throw new Error("store not opened");
  return _store;
}
