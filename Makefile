.PHONY: up down reset logs install dev build test typecheck migrate seed smoke screenshot export

up:
	docker compose up --build

down:
	docker compose down

reset:
	docker compose down -v --remove-orphans

logs:
	docker compose logs -f api web postgres

install:
	npm install

dev:
	npm run dev

build:
	npm run build

test:
	npm run test

typecheck:
	npm run typecheck

migrate:
	npm run db:migrate

seed:
	npm run db:seed

smoke:
	npm run smoke

screenshot:
	npm run screenshot -- http://localhost:3000/demo/studio-bilanca screenshots/studio-bilanca.png

export:
	npm run export:static -- studio-bilanca
