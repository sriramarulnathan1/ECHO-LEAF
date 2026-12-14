import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const forbitRoot = path.resolve(__dirname, 'FORBIT');
const forbitWebRoot = path.join(forbitRoot, 'web');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
};

function sendFile(req, res, filePath, extraHeaders = {}) {
  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    return false;
  }

  const stat = fs.statSync(filePath);
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  const baseHeaders = {
    'Content-Type': contentType,
    'Access-Control-Allow-Origin': '*',
    ...extraHeaders,
  };

  const range = req.headers.range;
  if (range && ext === '.mp4') {
    const match = /bytes=(\d*)-(\d*)/.exec(range);
    if (match) {
      const start = match[1] ? parseInt(match[1], 10) : 0;
      const end = match[2] ? parseInt(match[2], 10) : stat.size - 1;
      if (start < stat.size && end < stat.size && start <= end) {
        res.writeHead(206, {
          ...baseHeaders,
          'Accept-Ranges': 'bytes',
          'Content-Range': `bytes ${start}-${end}/${stat.size}`,
          'Content-Length': end - start + 1,
        });
        fs.createReadStream(filePath, { start, end }).pipe(res);
        return true;
      }
    }
  }

  res.writeHead(200, {
    ...baseHeaders,
    'Accept-Ranges': 'bytes',
    'Content-Length': stat.size,
  });
  fs.createReadStream(filePath).pipe(res);
  return true;
}

function safeJoin(baseDir, relPath) {
  const decoded = decodeURIComponent(relPath).replace(/^\/+/, '');
  const resolved = path.resolve(baseDir, decoded);
  if (!resolved.startsWith(path.resolve(baseDir))) {
    return null;
  }
  return resolved;
}

function createForbitMiddleware() {
  return (req, res, next) => {
    if (!req.url || (req.method !== 'GET' && req.method !== 'HEAD')) {
      return next();
    }

    const reqPath = req.url.split('?')[0];

    if (reqPath === '/forbit') {
      res.writeHead(302, { Location: '/forbit/' });
      res.end();
      return;
    }

    if (reqPath === '/forbit/' || reqPath === '/forbit/index.html') {
      if (sendFile(req, res, path.join(forbitWebRoot, 'index.html'))) return;
    }

    if (reqPath.startsWith('/forbit/')) {
      const subPath = reqPath.slice('/forbit/'.length);
      const target = safeJoin(forbitWebRoot, subPath);
      if (target && sendFile(req, res, target)) return;
    }

    if (reqPath === '/style.css' || reqPath === '/app.js' || reqPath === '/forest_data.js') {
      const target = safeJoin(forbitWebRoot, reqPath);
      if (target && sendFile(req, res, target)) return;
    }

    if (reqPath.startsWith('/satellite_imagery/')) {
      const target = safeJoin(forbitWebRoot, reqPath);
      if (target && sendFile(req, res, target)) return;
    }

    if (reqPath === '/api/health') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ status: 'healthy', project: 'FOREST HEARTBEAT', rule_r1_status: 'COMPLIANT' }));
      return;
    }

    if (reqPath === '/api/forests' || reqPath === '/api/forests.json') {
      const registryFile = path.join(forbitRoot, 'configs', 'forest_registry.json');
      if (sendFile(req, res, registryFile)) return;
    }

    if (reqPath === '/api/results' || reqPath === '/api/results.json') {
      const resultsFile = path.join(forbitRoot, 'results', 'results.json');
      if (sendFile(req, res, resultsFile)) return;
    }

    if (reqPath === '/api/monthly-alerts') {
      const resultsFile = path.join(forbitRoot, 'results', 'results.json');
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      if (fs.existsSync(resultsFile)) {
        const parsed = JSON.parse(fs.readFileSync(resultsFile, 'utf-8'));
        res.end(JSON.stringify(parsed.phase_2_extension || {}));
      } else {
        res.end('{}');
      }
      return;
    }

    if (reqPath === '/api/export-top50.csv') {
      const csvFile = path.join(forbitRoot, 'reports', 'fsi_top50_patrol_manifest.csv');
      if (
        sendFile(req, res, csvFile, {
          'Content-Disposition': 'attachment; filename="forest_heartbeat_top50_alerts.csv"',
        })
      ) {
        return;
      }
    }

    if (reqPath.startsWith('/api/reports/')) {
      const name = path.basename(reqPath.slice('/api/reports/'.length));
      if (name.endsWith('.md')) {
        const fid = name.replace(/\.md$/, '');
        const mdFile = path.join(forbitRoot, 'reports', `${fid}_incident_report.md`);
        if (
          sendFile(req, res, mdFile, {
            'Content-Disposition': `attachment; filename="${fid}_incident_report.md"`,
          })
        ) {
          return;
        }
      } else {
        const fid = name.replace(/\.json$/, '');
        const reportFile = path.join(forbitRoot, 'reports', `${fid}_incident_report.json`);
        if (sendFile(req, res, reportFile)) return;
      }
    }

    if (reqPath.startsWith('/api/manifests/')) {
      const filename = path.basename(reqPath.slice('/api/manifests/'.length));
      const csvFile = path.join(forbitRoot, 'reports', filename);
      if (
        sendFile(req, res, csvFile, {
          'Content-Disposition': `attachment; filename="${filename}"`,
        })
      ) {
        return;
      }
    }

    if (reqPath.startsWith('/api/dossiers/')) {
      const filename = path.basename(reqPath.slice('/api/dossiers/'.length));
      const mdFile = path.join(forbitRoot, 'reports', filename);
      if (
        sendFile(req, res, mdFile, {
          'Content-Disposition': `attachment; filename="${filename}"`,
        })
      ) {
        return;
      }
    }

    next();
  };
}

function copyDirRecursive(srcDir, destDir) {
  if (!fs.existsSync(srcDir)) return;
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function forbitDashboardPlugin() {
  let outDir = path.resolve(__dirname, 'dist');

  return {
    name: 'forbit-dashboard-plugin',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    configureServer(server) {
      server.middlewares.use(createForbitMiddleware());
    },
    configurePreviewServer(server) {
      server.middlewares.use(createForbitMiddleware());
    },
    closeBundle() {
      // Bundle FORBIT web dashboard into dist/forbit/ and shared root assets into dist/
      copyDirRecursive(forbitWebRoot, path.join(outDir, 'forbit'));
      copyDirRecursive(
        path.join(forbitWebRoot, 'satellite_imagery'),
        path.join(outDir, 'satellite_imagery')
      );

      const apiDir = path.join(outDir, 'api');
      fs.mkdirSync(apiDir, { recursive: true });

      const registrySrc = path.join(forbitRoot, 'configs', 'forest_registry.json');
      if (fs.existsSync(registrySrc)) {
        fs.copyFileSync(registrySrc, path.join(apiDir, 'forests.json'));
      }

      const resultsSrc = path.join(forbitRoot, 'results', 'results.json');
      if (fs.existsSync(resultsSrc)) {
        fs.copyFileSync(resultsSrc, path.join(apiDir, 'results.json'));
      }

      const reportsSrcDir = path.join(forbitRoot, 'reports');
      if (fs.existsSync(reportsSrcDir)) {
        const reportsOutDir = path.join(apiDir, 'reports');
        const manifestsOutDir = path.join(apiDir, 'manifests');
        fs.mkdirSync(reportsOutDir, { recursive: true });
        fs.mkdirSync(manifestsOutDir, { recursive: true });

        for (const file of fs.readdirSync(reportsSrcDir)) {
          const fullSrc = path.join(reportsSrcDir, file);
          if (!fs.statSync(fullSrc).isFile()) continue;

          if (file.endsWith('_incident_report.md')) {
            const fid = file.replace(/_incident_report\.md$/, '');
            fs.copyFileSync(fullSrc, path.join(reportsOutDir, `${fid}.md`));
          } else if (file.endsWith('_incident_report.json')) {
            const fid = file.replace(/_incident_report\.json$/, '');
            fs.copyFileSync(fullSrc, path.join(reportsOutDir, `${fid}.json`));
          } else if (file.endsWith('.csv')) {
            fs.copyFileSync(fullSrc, path.join(manifestsOutDir, file));
          }
        }
      }
    },
  };
}

export default defineConfig({
  plugins: [forbitDashboardPlugin()],
});
