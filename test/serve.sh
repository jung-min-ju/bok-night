#!/bin/sh
# wrangler 없이 서버만 띄운다 (부하 시험용): PORT=8793 BUDGET=55 sh test/serve.sh
P=${PORT:-8793}; D=$(mktemp -d); OUT=$D/public npx wrangler deploy --dry-run --outdir $D >/dev/null 2>&1; mkdir $D/db; [ -n "$OPEN" ] && sed -i 's/now >= CITIES\[city\]\.at/true/' $D/server.js
cat > $D/c.capnp <<C
using Workerd = import "/workerd/workerd.capnp";
const config :Workerd.Config = (services = [(name = "main", worker = .w), (name = "db", disk = (path = "$D/db", writable = true)), (name="internet", network=(allow=["public"], tlsOptions=(trustBrowserCas=true)))], sockets = [(name = "http", address = "127.0.0.1:$P", http = (), service = "main")]);
const w :Workerd.Worker = (modules = [(name = "server.js", esModule = embed "server.js")], compatibilityDate = "2026-12-01",
 bindings = [(name="LOAD_TEST", text="${LOAD_TEST-1}"),(name="BUDGET_USD", text="${BUDGET:-55}"),(name="STATUS_KEY", text="local"),(name="LOBBY", durableObjectNamespace="Lobby"),(name="BLOCK", durableObjectNamespace="Block")],
 durableObjectNamespaces = [(className="Lobby", uniqueKey="lobby", enableSql=true),(className="Block", uniqueKey="block", enableSql=true)], durableObjectStorage = (localDisk = "db"));
C
exec ./node_modules/@cloudflare/workerd-linux-64/bin/workerd serve $D/c.capnp --experimental
