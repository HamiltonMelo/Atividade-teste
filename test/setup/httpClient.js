const http = require('http');
async function startServer(app) {
    const server = http.createServer(app);
    // Porta 0 = o SO escolhe uma porta livre automaticamente
    await new Promise((resolve) => server.listen(0, '127.0.0.1',
        resolve));
    const { address, port } = server.address();
    const baseUrl = `http://${address}:${port}`;
    return {
        baseUrl,
        close: () =>
            new Promise((resolve, reject) =>
                server.close((err) => (err ? reject(err) : resolve())),
            ),
    };
}
async function httpJson(
    baseUrl,
    path,
    { method = 'GET', headers = {}, body } = {},
) {
    const res = await fetch(`${baseUrl}${path}`, {
        method,
        headers: {
            'Content-Type': 'application/json',
            ...headers,
        },
        body: body ? JSON.stringify(body) : undefined,
    });
    const contentType = res.headers.get('content-type') || '';

    const data = contentType.includes('application/json')
        ? await res.json()
        : await res.text();
    return { status: res.status, data, headers: res.headers };
}
module.exports = { startServer, httpJson };