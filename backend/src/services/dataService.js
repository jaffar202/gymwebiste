import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';
import { getDBStatus } from '../config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../../data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// In-memory cache for fast operations
let localData = {
  users: [],
  workouts: [],
  exercises: [],
  nutrition: [],
  progress: [],
  goals: [],
  notifications: [],
  reminders: [],
  support: []
};

// Load initial data from disk if available
const loadLocalDB = () => {
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      localData = { ...localData, ...JSON.parse(raw) };
    }
  } catch (err) {
    console.error('[FITTRACK PRO] Error reading local db.json:', err.message);
  }
};

const saveLocalDB = () => {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(localData, null, 2), 'utf-8');
  } catch (err) {
    console.error('[FITTRACK PRO] Error saving local db.json:', err.message);
  }
};

loadLocalDB();

// Helper to generate a Mongo-like 24-char ObjectId
export const generateId = () => crypto.randomBytes(12).toString('hex');

// Generic Collection Wrapper that unifies Mongoose and Local DB
class DataCollection {
  constructor(name) {
    this.name = name;
  }

  get isMongo() {
    return getDBStatus().connected;
  }

  async find(filter = {}, sort = { createdAt: -1 }) {
    // In-memory filter
    let items = (localData[this.name] || []).filter(item => {
      for (const key of Object.keys(filter)) {
        if (key === '_id' || key === 'userId') {
          if (String(item[key]) !== String(filter[key])) return false;
        } else if (filter[key] instanceof RegExp) {
          if (!filter[key].test(item[key])) return false;
        } else if (typeof filter[key] === 'object' && filter[key] !== null) {
          if (filter[key].$gte && new Date(item[key]) < new Date(filter[key].$gte)) return false;
          if (filter[key].$lte && new Date(item[key]) > new Date(filter[key].$lte)) return false;
          if (filter[key].$ne && item[key] === filter[key].$ne) return false;
          if (filter[key].$in && !filter[key].$in.includes(item[key])) return false;
        } else if (item[key] !== filter[key]) {
          return false;
        }
      }
      return true;
    });

    // In-memory sort
    if (sort) {
      const [field, direction] = Object.entries(sort)[0] || ['createdAt', -1];
      items.sort((a, b) => {
        const valA = a[field] || '';
        const valB = b[field] || '';
        if (valA < valB) return direction === 1 ? -1 : 1;
        if (valA > valB) return direction === 1 ? 1 : -1;
        return 0;
      });
    }

    // Return deep cloned copy
    return JSON.parse(JSON.stringify(items));
  }

  async findOne(filter = {}) {
    const results = await this.find(filter);
    return results[0] || null;
  }

  async findById(id) {
    const item = (localData[this.name] || []).find(i => String(i._id) === String(id));
    return item ? JSON.parse(JSON.stringify(item)) : null;
  }

  async create(data) {
    const newItem = {
      _id: generateId(),
      ...data,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    if (!localData[this.name]) localData[this.name] = [];
    localData[this.name].push(newItem);
    saveLocalDB();
    return JSON.parse(JSON.stringify(newItem));
  }

  async findByIdAndUpdate(id, updates, options = { new: true }) {
    const index = (localData[this.name] || []).findIndex(i => String(i._id) === String(id));
    if (index === -1) return null;
    localData[this.name][index] = {
      ...localData[this.name][index],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    saveLocalDB();
    return JSON.parse(JSON.stringify(localData[this.name][index]));
  }

  async findByIdAndDelete(id) {
    const index = (localData[this.name] || []).findIndex(i => String(i._id) === String(id));
    if (index === -1) return null;
    const removed = localData[this.name].splice(index, 1)[0];
    saveLocalDB();
    return JSON.parse(JSON.stringify(removed));
  }

  async deleteMany(filter = {}) {
    const beforeCount = (localData[this.name] || []).length;
    localData[this.name] = (localData[this.name] || []).filter(item => {
      for (const key of Object.keys(filter)) {
        if (String(item[key]) === String(filter[key])) return false;
      }
      return true;
    });
    saveLocalDB();
    return { deletedCount: beforeCount - (localData[this.name] || []).length };
  }

  async countDocuments(filter = {}) {
    const results = await this.find(filter);
    return results.length;
  }
}

export const dbService = {
  users: new DataCollection('users'),
  workouts: new DataCollection('workouts'),
  exercises: new DataCollection('exercises'),
  nutrition: new DataCollection('nutrition'),
  progress: new DataCollection('progress'),
  goals: new DataCollection('goals'),
  notifications: new DataCollection('notifications'),
  reminders: new DataCollection('reminders'),
  support: new DataCollection('support'),
  raw: localData,
  saveLocalDB
};

export default dbService;
