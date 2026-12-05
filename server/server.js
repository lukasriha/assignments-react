const jsonServer = require("json-server");
const server = jsonServer.create();
const router = jsonServer.router("db.json");
const middlewares = jsonServer.defaults();

server.use(middlewares);

server.use(jsonServer.bodyParser);
server.use((req, res, next) => {
    if (req.method === "POST") {
        req.body.createdAt = Date.now();
    }
    next();
});

// S1: mark a single item as done. Sets `isDone` (the "done" field in this data) and `finishedAt` to now.
// POST because it's an action and isn't idempotent: every call sets a new `finishedAt`.
// Registered before the default router, which would otherwise treat `/items/:id/done` as a nested resource.
server.post("/items/:id/done", (req, res) => {
    const id = Number(req.params.id);
    const items = router.db.get("items");

    if (!Number.isInteger(id) || !items.find({ id }).value()) {
        res.status(404).json({ error: `Item ${req.params.id} not found` });
        return;
    }

    const updated = items.find({ id }).assign({ isDone: true, finishedAt: Date.now() }).write();
    res.json(updated);
});

// Use default router
server.use(router);
server.listen(3000, () => {
    console.log("JSON Server is running");
});
