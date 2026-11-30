.PHONY: up down test test-api test-integrations test-web seed

up:            ## Sobe toda a stack (Docker)
	docker compose up --build
down:
	docker compose down
seed:
	docker compose exec api python manage.py seed_demo
test: test-api test-integrations test-web
test-api:      ## Requer Postgres com pgvector (ver README, modo sem Docker)
	cd apps/api && python -m pytest
test-integrations:
	cd services/integrations && python -m pytest
test-web:
	cd apps/web && npm run typecheck && npm test
