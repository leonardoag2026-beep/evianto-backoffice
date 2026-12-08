import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

// ESM __dirname shim
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Health check (before SPA fallback - Express 5 matches in order)
app.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: 'online',
    service: 'Evianto Backoffice',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  })
})

// Resolve path to dist
const distPath = path.resolve(__dirname, '../dist');

// Serve static assets
app.use(
  express.static(distPath, {
    setHeaders: (res: Response, filePath: string) => {
      const ext = path.extname(filePath).toLowerCase();
      if (ext === '.html' || ext === '.htm') {
        // Never cache HTML
        res.setHeader('Cache-Control', 'no-store');
      } else if (['.js', '.css', '.mjs'].includes(ext)) {
        // Never cache JS/CSS — forces fresh load on every deploy
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
      } else if (['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg', '.ico'].includes(ext)) {
        // Images cache for 1 day
        res.setHeader('Cache-Control', 'max-age=86400, public');
      } else if (['.ttf', '.woff', '.woff2', '.eot', '.otf'].includes(ext)) {
        // Fonts cache for 1 year (immutable — hash in filename)
        res.setHeader('Cache-Control', 'max-age=31536000, public, immutable');
      } else {
        // Other assets (fonts, etc.) cache for 1 day
        res.setHeader('Cache-Control', 'public, max-age=86400');
      }
    },
  })
);

// SPA fallback: send index.html for unknown routes (Express 5 compatible)
app.get('/{*splat}', (_req: Request, res: Response) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Server running on http://localhost:${PORT}`);
});
