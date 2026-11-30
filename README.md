# Vértice Digital — Plataforma

Monorepo: site institucional + painel admin + portal do cliente (Next.js) · núcleo Django/DRF · serviço Flask de integrações · PostgreSQL + pgvector · Redis + Celery · Nginx.

```
apps/web            Next.js 16 + React 19 + TypeScript + Tailwind 4 + Framer Motion (UI estilo shadcn)
apps/api            Django 5.2 LTS + DRF + JWT + OpenAPI (drf-spectacular) + Celery
services/integrations  Flask: webhooks assinados (HMAC) -> Django
infrastructure/nginx   proxy reverso
.github/workflows      CI (ruff, pytest, typecheck, vitest, build)
```

## Arquitetura em 1 minuto
- **Browser → Next.js (BFF)**: login grava JWT em cookies **httpOnly**; o browser chama `/api/proxy/*` e `/api/auth/*`, nunca o Django direto (token inacessível a JS; checagem de `Origin` contra CSRF).
- **Django** é o núcleo (regras, auth por papéis `admin/manager/member/client`, isolamento de dados do cliente). **Flask** só recebe webhooks externos e repassa por rota interna com token.
- **IA/RAG**: `apps/api/apps/ai` — chunking → embeddings → pgvector (HNSW, cosseno) → resposta com fontes + auditoria (`AgentLog`). Provedores plugáveis por variável de ambiente.
  Padrão `hash` + `extractive` = local, sem custo, **sem qualidade semântica de LLM real** (serve para dev/testes). `openai_compatible` aceita qualquer API no formato OpenAI (não testado contra um provedor real).

## Opção A — Docker (recomendada)
```bash
cp .env.example .env
docker compose up --build
```
- Site: http://localhost:8080 (via Nginx) ou http://localhost:3000
- Swagger: http://localhost:8000/api/docs/ · Django Admin: http://localhost:8000/django-admin/
- Logins demo (senha `Vertice@2026!`): `admin@vertice.digital`, `gerente@vertice.digital`, `cliente@orbita.com.br`

## Opção B — sem Docker (como foi validado)
Pré-requisitos: Python 3.12+, Node 22+, PostgreSQL 16 **com pgvector**, Redis.
```bash
# banco (usuário precisa poder criar a extensão "vector"; no dev, SUPERUSER)
createdb vertice   # usuário vertice / senha vertice_dev_pw (padrões em settings/base.py)

cd apps/api && python -m venv .venv && source .venv/bin/activate
pip install -r requirements/dev.txt
python manage.py migrate && python manage.py seed_demo
python manage.py runserver 8000

cd services/integrations && python -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt
DJANGO_INTERNAL_URL=http://localhost:8000 gunicorn "app:create_app()" -b 127.0.0.1:5001

cd apps/web && npm ci && API_INTERNAL_URL=http://localhost:8000 COOKIE_SECURE=false npm run dev
# Celery (opcional em dev): cd apps/api && celery -A config worker -l info
```

## Testes
```bash
cd apps/api && pytest --cov                 # 44 testes (Postgres+pgvector necessário)
cd services/integrations && pytest          # 7 testes
cd apps/web && npm run typecheck && npm test   # 12 testes (Vitest)
cd apps/web && npx playwright install chromium && npm run test:e2e   # E2E, com a stack no ar
```

## Roteiro de validação manual
1. `/` carrega com serviços e cases (vindos da API). 2. `/contato` envia lead → aparece em `/admin/leads` (login admin). 3. Em Leads: mude status, clique **Converter**. 4. `/admin/projetos` → detalhe → altere status de tarefa. 5. Login `cliente@orbita.com.br` → `/portal` mostra só o projeto dele; `/admin` redireciona. 6. `/portal/assistente`: "Quanto tempo leva um MVP?". 7. Webhook Flask:
```bash
BODY='{"name":"Zap","email":"zap@empresa.com","message":"Oi"}'
SIG=$(printf '%s' "$BODY" | openssl dgst -sha256 -hmac 'dev-webhook-secret-change-me' | awk '{print $2}')
curl -X POST localhost:5001/webhooks/lead -H "X-Signature: sha256=$SIG" -H 'Content-Type: application/json' -d "$BODY"
```

## Decisões (ADRs resumidos)
- **Monólito modular Django** + 1 microsserviço Flask (YAGNI: `ai-engine` e `document-service` ficam como evolução; hoje a IA vive no Django).
- **Django 5.2 LTS** (estável) em vez da versão mais recente. **TypeScript 5.9** (não 7, para compatibilidade com Next).
- **BFF com cookies httpOnly** em vez de JWT em localStorage.
- Páginas públicas renderizam por requisição (`no-store`); evolução: ISR/cache com revalidação.

## Antes de produção (não feito)
Trocar todos os segredos do `.env`; `config.settings.prod` + HTTPS (remova `COOKIE_SECURE=false`); `collectstatic`; backups do Postgres; monitoramento de erros (ex.: Sentry); rate limit no Nginx; **não** rodar `seed_demo`; revisar CSP; provedor de IA real.
