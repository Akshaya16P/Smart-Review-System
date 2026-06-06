MongoDB setup & troubleshooting

1) Quick local Docker (recommended for local dev)

- Create / use existing `docker-compose.yml` at repo root (already present). To start local MongoDB + mongo-express:

```bash
# from repo root
docker compose up -d
# wait a few seconds, then seed backend
npm run seed --prefix backend
```

- If you want the minimal docker-compose snippet (mongo + mongo-express):

```yaml
version: '3.8'
services:
  mongo:
    image: mongo:6.0
    restart: unless-stopped
    environment:
      MONGO_INITDB_DATABASE: smart-review
    ports:
      - '27017:27017'
    volumes:
      - ./data/db:/data/db

  mongo-express:
    image: mongo-express:1.0.0
    restart: unless-stopped
    ports:
      - '8081:8081'
    environment:
      ME_CONFIG_MONGODB_SERVER: mongo
      ME_CONFIG_MONGODB_ENABLE_ADMIN: 'true'
```

2) Commands to run locally (copy/paste)

```bash
# start DB locally
docker compose up -d
# seed demo data
npm run seed --prefix backend
# start backend dev (hot-reload)
npm run dev --prefix backend
# start frontend dev (Vite)
npm run dev --prefix frontend -- --host
```

3) MongoDB Atlas (remote) - quick whitelist steps

- Login to MongoDB Atlas console.
- Go to Network Access -> IP Access List -> Add IP Address.
- Click "Add Current IP Address" (recommended) or temporarily add `0.0.0.0/0` for quick testing (not for production).
- Ensure your cluster is running and the database user in your connection string has correct roles (readWrite on the target DB).

4) DNS / SRV troubleshooting (if you see `querySrv ECONNREFUSED`)

- Your environment may block SRV DNS lookups or outbound connections to Atlas. Test from your machine/host:

```bash
# SRV lookup
nslookup -type=SRV _mongodb._tcp.<your-cluster-host>
# Example
nslookup -type=SRV _mongodb._tcp.smartreviewsystem.0btzzfx.mongodb.net
```

- If SRV fails, try adding your IP to Atlas and retry. If DNS is blocked (corporate VPN/firewall), run locally with Docker or use a network that allows DNS SRV lookups.
- You can also test Node-level connect using the helper script we added:

```bash
node backend/scripts/check-mongo.js
```

5) Non-SRV connection-string template (use only if Atlas exposes mongodb:// hosts or you have the explicit host list)

```text
mongodb://host1:27017,host2:27017,host3:27017/smartreviewsystem?replicaSet=YourRS&authSource=admin&retryWrites=true&w=majority
```

6) Retry checklist before I re-run seeder

- [ ] Add current IP to Atlas IP Access List (or allow 0.0.0.0/0 temporarily).
- [ ] Confirm cluster state: `Cluster -> Overview` shows "Active".
- [ ] Confirm DB user credentials in `backend/.env` match Atlas user.
- [ ] Optionally test DNS SRV with `nslookup` above, or run `node backend/scripts/check-mongo.js`.

If you want, I can re-run the seeder here after you confirm the Atlas IP whitelist or after you run Docker locally. If you'd like, I can also add a small `README` section to the repo root that contains these steps.
