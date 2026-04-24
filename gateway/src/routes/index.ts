import {createProxyMiddleware, RequestHandler} from "http-proxy-middleware";
import {Router} from "express";
import {authMiddleware} from "../middleware/auth.middleware";

const router = Router();

type RouteConfig = {
    target: string;
    requiresAuth?: boolean;
    pathRewrite?: Record<string, string>;
};

const routeConfigs: Record<string, RouteConfig> = {
    "/auth": {target: "http://localhost:3001", pathRewrite: {"^/api": "/api/auth"}},
    "/products": {target: "http://localhost:3002", pathRewrite: {"^/api": "/api/products"}},
    "/orders": {target: "http://localhost:3003", pathRewrite: {"^/api": "/api/orders"}, requiresAuth: true},
};

Object.entries(routeConfigs).forEach(([path, config]) => {
    const proxyOptions = {
        target: config.target,
        changeOrigin: true,
        pathRewrite: config.pathRewrite,
        selfHandleResponse: false,
        on: {
            proxyReq: (proxyReq: any, req: any) => {
                console.log(`[Gateway] ${req.method} ${req.path} -> ${config.target}`);
                if (req.body) {
                    const body = JSON.stringify(req.body);
                    proxyReq.setHeader("Content-Type", "application/json");
                    proxyReq.setHeader("Content-Length", Buffer.byteLength(body));
                    proxyReq.write(body);
                }
            },
            proxyRes: (proxyRes: any) => {
                console.log(`[Gateway] Response status: ${proxyRes.statusCode}`);
            },
            error: (err: Error) => {
                console.error(`[Gateway] Proxy error:`, err.message);
            },
        },
    };

    if (config.requiresAuth) {
        router.use(path, authMiddleware as RequestHandler, createProxyMiddleware(proxyOptions));
    } else {
        router.use(path, createProxyMiddleware(proxyOptions));
    }
});

export default router;