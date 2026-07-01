import { vi } from 'vitest';
import * as fakeIndexedDB from 'fake-indexeddb';

// Polyfill indexedDB and related types for jsdom test environment
vi.stubGlobal('indexedDB', new fakeIndexedDB.IDBFactory());
vi.stubGlobal('IDBFactory', fakeIndexedDB.IDBFactory);
vi.stubGlobal('IDBRequest', fakeIndexedDB.IDBRequest);
vi.stubGlobal('IDBTransaction', fakeIndexedDB.IDBTransaction);
vi.stubGlobal('IDBCursor', fakeIndexedDB.IDBCursor);
vi.stubGlobal('IDBCursorWithValue', fakeIndexedDB.IDBCursorWithValue);
vi.stubGlobal('IDBDatabase', fakeIndexedDB.IDBDatabase);
vi.stubGlobal('IDBIndex', fakeIndexedDB.IDBIndex);
vi.stubGlobal('IDBKeyRange', fakeIndexedDB.IDBKeyRange);
vi.stubGlobal('IDBOpenDBRequest', fakeIndexedDB.IDBOpenDBRequest);
vi.stubGlobal('IDBObjectStore', fakeIndexedDB.IDBObjectStore);
