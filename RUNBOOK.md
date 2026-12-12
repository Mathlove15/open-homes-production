# Production Operations Runbook

## 1. Live Service Endpoints
- **Frontend Web App:** `http://<SERVER_IP>` (Host Port 80 -> NGINX Container Port 8080)
- **Backend REST API:** `http://<SERVER_IP>:5002/api` (Host Port 5002 -> Express Container Port 5000)
- **Health Check Endpoint:** `http://<SERVER_IP>:5002/health`

## 2. Standard Deployment & Updates
To pull the latest merged changes from `main` and rebuild containers with minimal downtime:
```bash
git pull origin main
docker compose -f docker-compose.prod.yml up --build -d
```

## 3. Triggering a Manual MLS Data Sync
To force an immediate RESO Web API ingestion cycle outside the 15-minute cron schedule:
```bash
curl -X POST http://localhost:5002/api/admin/trigger-sync \
  -H "x-admin-api-key: <ADMIN_API_KEY_FROM_ENV>"
```

## 4. Database Backup & Disaster Recovery

### Create a Timestamped SQL Backup
```bash
docker exec real_estate_postgres_prod pg_dump -U prod_re_admin real_estate_prod > backup_$(date +%F).sql
```

### Restore from a SQL Backup
```bash
cat backup_YYYY-MM-DD.sql | docker exec -i real_estate_postgres_prod psql -U prod_re_admin -d real_estate_prod
```

> **Restore drill — December 12, 2026.** Created a PostgreSQL backup from the local Docker app and restored it into a separate database (`opendoor_restore_20261212131349`) with `ON_ERROR_STOP=1`. Verified that `public.properties` and `public.sponsors` were present after the restore, then removed the temporary restore database and SQL dump.

## 5. Emergency Rollback Procedure
If a bad deployment reaches production:
1. Identify the last known good commit hash: `git log -n 5 --oneline`
2. Revert to that commit: `git checkout <GOOD_COMMIT_HASH>`
3. Rebuild the containers: `docker compose -f docker-compose.prod.yml up --build -d`
