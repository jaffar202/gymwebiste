import http from 'http';
import url from 'url';
import fs from 'fs';
import path from 'path';

export class MiniRouter {
  constructor(prefix = '') {
    this.prefix = prefix;
    this.routes = [];
    this.middlewares = [];
    this.errorMiddlewares = [];
  }

  use(...args) {
    if (args.length === 1 && typeof args[0] === 'function') {
      const fn = args[0];
      if (fn.length === 4) {
        this.errorMiddlewares.push({ path: '', fn });
      } else {
        this.middlewares.push({ path: '', fn });
      }
    } else if (args.length === 2 && typeof args[0] === 'string' && typeof args[1] === 'function') {
      const prefix = args[0];
      const fn = args[1];
      if (fn.length === 4) {
        this.errorMiddlewares.push({ path: prefix, fn });
      } else {
        this.middlewares.push({ path: prefix, fn });
      }
    } else if (args.length === 2 && typeof args[0] === 'string' && (args[1] instanceof MiniRouter || (args[1] && args[1].routes))) {
      // Sub-router mount
      const subPrefix = args[0].replace(/\/+$/, '');
      const subRouter = args[1];
      for (const m of subRouter.middlewares) {
        const fullPath = subPrefix + (m.path ? (m.path.startsWith('/') ? m.path : '/' + m.path) : '');
        this.middlewares.push({ path: fullPath, fn: m.fn });
      }
      for (const em of subRouter.errorMiddlewares) {
        const fullPath = subPrefix + (em.path ? (em.path.startsWith('/') ? em.path : '/' + em.path) : '');
        this.errorMiddlewares.push({ path: fullPath, fn: em.fn });
      }
      for (const r of subRouter.routes) {
        const fullPath = subPrefix + (r.path.startsWith('/') ? r.path : '/' + r.path);
        this.routes.push({
          method: r.method,
          path: fullPath,
          handlers: r.handlers
        });
      }
    }
    return this;
  }

  addRoute(method, pathStr, handlers) {
    this.routes.push({
      method: method.toUpperCase(),
      path: pathStr.startsWith('/') ? pathStr : '/' + pathStr,
      handlers: handlers.flat()
    });
  }

  get(pathStr, ...handlers) {
    this.addRoute('GET', pathStr, handlers);
    return this;
  }

  post(pathStr, ...handlers) {
    this.addRoute('POST', pathStr, handlers);
    return this;
  }

  put(pathStr, ...handlers) {
    this.addRoute('PUT', pathStr, handlers);
    return this;
  }

  delete(pathStr, ...handlers) {
    this.addRoute('DELETE', pathStr, handlers);
    return this;
  }

  patch(pathStr, ...handlers) {
    this.addRoute('PATCH', pathStr, handlers);
    return this;
  }

  options(pathStr, ...handlers) {
    this.addRoute('OPTIONS', pathStr, handlers);
    return this;
  }

  route(pathStr) {
    const self = this;
    return {
      get(...handlers) { self.get(pathStr, ...handlers); return this; },
      post(...handlers) { self.post(pathStr, ...handlers); return this; },
      put(...handlers) { self.put(pathStr, ...handlers); return this; },
      delete(...handlers) { self.delete(pathStr, ...handlers); return this; },
      patch(...handlers) { self.patch(pathStr, ...handlers); return this; }
    };
  }
}

export class MiniApp extends MiniRouter {
  constructor() {
    super();
    this.server = null;
  }

  static Router() {
    return new MiniRouter();
  }

  static json(options = {}) {
    return (req, res, next) => next();
  }

  static urlencoded(options = {}) {
    return (req, res, next) => next();
  }

  static static(dirPath) {
    return (req, res, next) => {
      const parsed = url.parse(req.url);
      const filePath = path.join(dirPath, parsed.pathname.replace(/^\/uploads/, ''));
      if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        const ext = path.extname(filePath).toLowerCase();
        const map = {
          '.jpg': 'image/jpeg',
          '.jpeg': 'image/jpeg',
          '.png': 'image/png',
          '.gif': 'image/gif',
          '.svg': 'image/svg+xml'
        };
        res.writeHead(200, { 'Content-Type': map[ext] || 'application/octet-stream' });
        fs.createReadStream(filePath).pipe(res);
      } else {
        next();
      }
    };
  }

  matchPath(routePath, requestPath) {
    const cleanRoute = routePath.split('?')[0].replace(/\/+$/, '') || '/';
    const cleanReq = requestPath.split('?')[0].replace(/\/+$/, '') || '/';

    const routeParts = cleanRoute.split('/').filter(Boolean);
    const reqParts = cleanReq.split('/').filter(Boolean);

    if (routeParts.length !== reqParts.length) return null;

    const params = {};
    for (let i = 0; i < routeParts.length; i++) {
      if (routeParts[i].startsWith(':')) {
        const paramName = routeParts[i].substring(1);
        params[paramName] = decodeURIComponent(reqParts[i]);
      } else if (routeParts[i].toLowerCase() !== reqParts[i].toLowerCase()) {
        return null;
      }
    }
    return params;
  }

  listen(port, callback) {
    this.server = http.createServer((req, res) => {
      // CORS preflight and headers
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');

      if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
      }

      // Enhance response
      res.status = function(code) {
        this.statusCode = code;
        return this;
      };

      res.json = function(data) {
        if (!this.headersSent) {
          this.setHeader('Content-Type', 'application/json; charset=utf-8');
        }
        this.end(JSON.stringify(data));
        return this;
      };

      res.send = function(data) {
        if (typeof data === 'object' && data !== null) {
          return this.json(data);
        }
        if (!this.headersSent) {
          this.setHeader('Content-Type', 'text/html; charset=utf-8');
        }
        this.end(String(data || ''));
        return this;
      };

      // Enhance request
      const parsedUrl = url.parse(req.url, true);
      req.path = parsedUrl.pathname;
      req.query = parsedUrl.query || {};
      req.params = {};
      req.get = req.header = function(name) {
        return this.headers[name.toLowerCase()];
      };

      // Body reading
      let bodyData = '';
      req.on('data', chunk => {
        bodyData += chunk;
      });

      req.on('end', async () => {
        if (bodyData) {
          try {
            req.body = JSON.parse(bodyData);
          } catch (e) {
            req.body = bodyData;
          }
        } else {
          req.body = {};
        }

        // Collect matching normal middlewares
        const normalPipeline = [];
        for (const m of this.middlewares) {
          if (!m.path || req.path.startsWith(m.path)) {
            normalPipeline.push(m.fn);
          }
        }

        // Find matching route
        let matchedRoute = null;
        let matchedParams = {};

        for (const r of this.routes) {
          if (r.method === req.method) {
            const params = this.matchPath(r.path, req.path);
            if (params !== null) {
              matchedRoute = r;
              matchedParams = params;
              break;
            }
          }
        }

        if (matchedRoute) {
          req.params = matchedParams;
          normalPipeline.push(...matchedRoute.handlers);
        } else {
          normalPipeline.push((q, s) => {
            s.status(404).json({ success: false, message: `Route ${req.method} ${req.path} not found` });
          });
        }

        // Runner function
        let index = 0;

        const runErrorHandler = (err) => {
          let errIndex = 0;
          const nextErr = (innerErr) => {
            if (errIndex < this.errorMiddlewares.length) {
              const em = this.errorMiddlewares[errIndex++];
              try {
                em.fn(innerErr || err, req, res, nextErr);
              } catch (catchErr) {
                nextErr(catchErr);
              }
            } else {
              // Final default error handling
              if (!res.headersSent) {
                res.status(err.status || 500).json({
                  success: false,
                  message: err.message || 'Internal Server Error'
                });
              }
            }
          };
          nextErr(err);
        };

        const next = async (err) => {
          if (err) {
            return runErrorHandler(err);
          }
          if (index < normalPipeline.length) {
            const handler = normalPipeline[index++];
            try {
              await handler(req, res, next);
            } catch (errHandler) {
              runErrorHandler(errHandler);
            }
          }
        };

        next();
      });
    });

    this.server.listen(port, callback);
    return this.server;
  }
}

export default MiniApp;
