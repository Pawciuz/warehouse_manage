# Warehouse Management System

System zarządzania magazynem komputerowym z obsługą użytkowników, przedmiotów i operacji magazynowych.

## Wymagania

- Docker & Docker Compose
- Node.js 18+ (jeśli uruchamiasz lokalnie bez Dockera)

## Uruchomienie

### 1. Upewnij się że skrypty mają odpowiednie uprawnienia

```bash
chmod +x scripts/*.sh
chmod +x docker/localstack/init/*.sh
```

### 2. Start aplikacji z Docker Compose

```bash
docker-compose up -d
```

Pierwsze uruchomienie może zająć kilka minut. Aplikacja automatycznie:
- Utworzy bazę danych MySQL
- Zainicjalizuje LocalStack S3
- Zaseeduje dane testowe
- Uruchomi aplikację Next.js

### 3. Sprawdzenie czy wszystko działa

```bash
docker-compose ps
```

Wszystkie serwisy powinny mieć status `Up` i `healthy`:
- `warehouse_mysql` - baza danych (port 3306)
- `warehouse_localstack` - S3 storage (port 4566)
- `warehouse_app` - aplikacja Next.js (port 3000)
- `warehouse_init` - kontener inicjalizacyjny (zakończy się automatycznie)

### 4. Otwórz aplikację

Przejdź do http://localhost:3000

## Logowanie

### Testowe konta:

**Manager:**
- Email: `manager@example.com`
- Hasło: `testpass`

**Worker:**
- Email: `worker@example.com`
- Hasło: `testpass`

## Architektura

- **Frontend:** Next.js 15 + React + TailwindCSS
- **Backend:** Next.js API Routes
- **Database:** MySQL 8.0
- **Storage:** LocalStack S3 (emulator AWS S3)
- **Auth:** NextAuth.js

## Porty

- `3000` - Aplikacja Next.js
- `3306` - MySQL
- `4566` - LocalStack S3

## Zatrzymywanie

```bash
docker-compose down
```

Aby usunąć również volumes (baza danych + S3):

```bash
docker-compose down -v
```

### Szybki restart

```bash
docker-compose down -v
docker-compose up -d
docker-compose logs -f
```

## Development

### Uruchomienie lokalnie (bez Dockera)

1. Uruchom tylko bazę i S3:
```bash
docker-compose up -d mysql localstack
```

2. Zainstaluj zależności:
```bash
npm install
```

3. Skonfiguruj `.env`:
```env
DATABASE_URL=mysql://warehouse:warehousepassword@localhost:3306/warehouse
NEXTAUTH_SECRET=your-secret-here
NEXTAUTH_URL=http://localhost:3000
S3_ENDPOINT=http://localhost:4566
S3_BUCKET=warehouse-images
AWS_ACCESS_KEY_ID=test
AWS_SECRET_ACCESS_KEY=test
AWS_REGION=eu-central-1
```

4. Uruchom dev server:
```bash
npm run dev
```

## Logi

```bash
docker-compose logs -f

docker logs warehouse_app -f

docker logs warehouse_localstack -f
```