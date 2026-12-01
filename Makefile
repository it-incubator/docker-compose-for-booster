# Short names for the long `docker compose -f ... -f ...` chains.
BASE  = docker-compose.yml
FRONT = -f $(BASE) -f docker-compose.front.yml
DEV   = -f $(BASE) -f docker-compose.front.yml -f docker-compose.dev.yml
E2E   = -p taskmanager-e2e -f $(BASE) -f docker-compose.e2e.yml

.PHONY: up down build push front-vite front-next dev dev-down e2e-up e2e-down e2e-vite e2e-next

## Employer: run everything from Docker Hub images
up:
	docker compose up -d
down:
	docker compose down

## Maintainer: build prod images from sources and publish them
build:
	docker compose build
push: build
	docker compose push

## Frontend dev on a ready backend
front-vite:
	docker compose $(FRONT) up --build db mailpit api web-vite
front-next:
	docker compose $(FRONT) up --build db mailpit api web-next

## Fullstack dev: everything mounted
dev:
	docker compose $(DEV) up --build
dev-down:
	docker compose $(DEV) down

## E2E (Playwright runs on the host)
e2e-up:
	docker compose $(E2E) up -d --build --wait
e2e-down:
	docker compose $(E2E) down -v
e2e-vite:
	cd e2e/web-vite && npx playwright test
e2e-next:
	cd e2e/web-next && npx playwright test
