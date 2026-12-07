import express, { Request, Response } from 'express';
import http from 'http';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { initialAppDatabase } from './src/data/initialData';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = parseInt(process.env.PORT || '3000', 10);
const DATA_DIR = path.resolve(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'database.json');
const BACKUP_DIR = path.join(DATA_DIR, 'backups');

// Ensure data and backup directories exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(BACKUP_DIR)) {
  fs.mkdirSync(BACKUP_DIR, { recursive: true });
}

// In-memory cache + persistent file sync
let currentDb = loadDatabase();

function loadDatabase() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const content = fs.readFileSync(DB_FILE, 'utf-8');
      const parsed = JSON.parse(content);
      if (parsed && parsed.school && parsed.students) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('Error loading database file, using initial data:', err);
  }
  // Initialize file with initialAppDatabase
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(initialAppDatabase, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to write initial database file:', err);
  }
  return initialAppDatabase;
}

function saveDatabase(newData: any) {
  currentDb = {
    ...newData,
    lastSavedAt: new Date().toISOString(),
  };

  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(currentDb, null, 2), 'utf-8');

    // Also write a rolling timestamped backup (keep last 10)
    const backupName = `backup_${Date.now()}.json`;
    fs.writeFileSync(path.join(BACKUP_DIR, backupName), JSON.stringify(currentDb), 'utf-8');

    // Clean old backups keeping max 10
    const files = fs.readdirSync(BACKUP_DIR).sort();
    if (files.length > 10) {
      for (let i = 0; i < files.length - 10; i++) {
        fs.unlinkSync(path.join(BACKUP_DIR, files[i]));
      }
    }
  } catch (err) {
    console.error('Error writing database to disk:', err);
  }
  return currentDb;
}

async function startServer() {
  const app = express();

  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ extended: true, limit: '50mb' }));

  // API Routes
  app.get('/api/health', (req: Request, res: Response) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  app.get('/api/data', (req: Request, res: Response) => {
    res.json(currentDb);
  });

  app.post('/api/save', (req: Request, res: Response) => {
    try {
      const data = req.body;
      if (!data || !data.school) {
        return res.status(400).json({ success: false, message: 'Format data tidak valid' });
      }
      const saved = saveDatabase(data);
      res.json({ success: true, lastSavedAt: saved.lastSavedAt });
    } catch (err: any) {
      console.error('Save error:', err);
      res.status(500).json({ success: false, message: err?.message || 'Gagal menyimpan data' });
    }
  });

  app.post('/api/restore', (req: Request, res: Response) => {
    try {
      const data = req.body;
      if (!data || !data.school || !Array.isArray(data.students)) {
        return res.status(400).json({ success: false, message: 'Format file pemulihan cadangan tidak cocok' });
      }
      const saved = saveDatabase(data);
      res.json({ success: true, message: 'Basis data berhasil dipulihkan', lastSavedAt: saved.lastSavedAt });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err?.message || 'Gagal memulihkan cadangan' });
    }
  });

  app.post('/api/reset', (req: Request, res: Response) => {
    try {
      const saved = saveDatabase(initialAppDatabase);
      res.json({ success: true, message: 'Data berhasil direset ke standar SDN 3 GODOG', data: saved });
    } catch (err: any) {
      res.status(500).json({ success: false, message: 'Gagal mereset data' });
    }
  });

  app.post('/api/clear', (req: Request, res: Response) => {
    try {
      const scope = req.body?.scope === 'grades' ? 'grades' : 'all';
      const userName = typeof req.body?.user === 'string' && req.body.user.trim() ? req.body.user.trim() : 'Operator';

      // Save an explicit pre-clear backup before emptying data
      try {
        const preClearName = `pre_clear_${Date.now()}.json`;
        fs.writeFileSync(path.join(BACKUP_DIR, preClearName), JSON.stringify(currentDb), 'utf-8');
      } catch (backupErr) {
        console.warn('Gagal membuat backup pra-kosongkan:', backupErr);
      }

      const clearedDb =
        scope === 'grades'
          ? {
              ...currentDb,
              grades: [],
              raporMetas: [],
              logs: [
                {
                  id: `log-${Date.now()}`,
                  timestamp: new Date().toISOString(),
                  user: userName,
                  action: 'Kosongkan Data Nilai & Rapor',
                  detail: 'Seluruh data simpan nilai dan catatan rapor telah dikosongkan.',
                },
                ...(currentDb.logs || []).slice(0, 49),
              ],
            }
          : {
              ...currentDb,
              teachers: [],
              students: [],
              grades: [],
              raporMetas: [],
              logs: [
                {
                  id: `log-${Date.now()}`,
                  timestamp: new Date().toISOString(),
                  user: userName,
                  action: 'Kosongkan Data Simpan',
                  detail: 'Seluruh data simpan (siswa, guru, nilai, dan rapor) telah dikosongkan.',
                },
              ],
            };

      const saved = saveDatabase(clearedDb);
      res.json({
        success: true,
        message:
          scope === 'grades'
            ? 'Data nilai dan rapor berhasil dikosongkan'
            : 'Seluruh data simpan berhasil dikosongkan',
        data: saved,
      });
    } catch (err: any) {
      console.error('Clear error:', err);
      res.status(500).json({ success: false, message: 'Gagal mengosongkan data simpan' });
    }
  });

  const httpServer = http.createServer(app);
  const isProduction = process.env.NODE_ENV === 'production';

  if (!isProduction) {
    const hmrDisabled = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
        ...(hmrDisabled ? { hmr: false } : {}),
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Rapor Digital SDN 3 Godog server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
