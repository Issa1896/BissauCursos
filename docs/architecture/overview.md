# Arquitetura do BissauCursos

## Visão Geral

BissauCursos é uma plataforma EAD SaaS completa, construída com arquitetura de microserviços em containers, seguindo princípios SOLID, Clean Architecture e Domain-Driven Design.

## Diagrama de Arquitetura

```
                                  ┌─────────────────────┐
                                  │   CloudFront CDN     │
                                  │   (Edge Caching)     │
                                  └─────────┬───────────┘
                                            │
                                  ┌─────────▼───────────┐
                                  │   Application LB     │
                                  │   (HTTPS/WSS)        │
                                  └─────────┬───────────┘
                                            │
                    ┌───────────────────────┼───────────────────────┐
                    │                       │                       │
            ┌───────▼───────┐      ┌────────▼───────┐      ┌───────▼───────┐
            │   Frontend     │      │   Django API   │      │   WebSocket   │
            │   React SPA    │      │   REST/Graph   │      │   Django      │
            │   PWA + SSR    │      │   Gunicorn x4  │      │   Channels    │
            └───────────────┘      └────────┬───────┘      └───────────────┘
                                            │
                    ┌───────────────────────┼───────────────────────┐
                    │                       │                       │
            ┌───────▼───────┐      ┌────────▼───────┐      ┌───────▼───────┐
            │  PostgreSQL    │      │    Redis 7     │      │   Celery      │
            │  16 Primary    │      │  Cache/Queue   │      │   Workers x4  │
            │  + Read Replica│      │  Session Store │      │   + Beat      │
            └───────────────┘      └────────────────┘      └───────────────┘
```

## Stack Decisões Técnicas

### Backend: Django + DRF (vs Node.js)

**Por que Django?**
| Critério | Django | Node.js/Express |
|----------|--------|-----------------|
| Admin nativo | ✅ Pronto | ❌ Precisa construir |
| ORM maduro | ✅ 20+ anos de otimização | ❌ Prisma/TypeORM (imaturo) |
| Segurança | ✅ CSRF, XSS, SQLi nativos | ❌ Middleware manual |
| Migrations | ✅ Automáticas | ❌ Prisma/TypeORM |
| Celery tasks | ✅ Maduro | ❌ Bull/BullMQ (menos recursos) |
| Permissions | ✅ DRF permissions | ❌ Manual |
| Serialização | ✅ DRF serializers | ❌ Manual |
| Cache | ✅ django-redis | ✅ node-cache |

**Trade-offs:**
- Django é ~15% mais lento que Node.js em requests puros
- Mas Django escala verticalmente com gunicorn + workers
- Para EAD, a produtividade do Django é 2x maior

### Frontend: React + TypeScript + Vite

| Aspecto | Escolha | Motivo |
|---------|---------|--------|
| Bundler | Vite 6 | 10x mais rápido que webpack |
| State | Zustand | Leve (1KB), sem boilerplate |
| Queries | TanStack Query | Cache, refetch, mutations |
| Forms | React Hook Form + Zod | Performance + validação |
| Estilos | TailwindCSS | Produtividade, bundle pequeno |
| Animação | Framer Motion | 60fps, API declarativa |
| PWA | vite-plugin-pwa | Service worker automático |
| SEO | react-helmet-async | Meta tags dinâmicas |

### Database: PostgreSQL (vs MySQL)

| Critério | PostgreSQL | MySQL |
|----------|-----------|-------|
| JSONB | ✅ Nativo, indexado | ❌ JSON plano |
| Full-Text Search | ✅ pg_trgm, tsvector | ❌ Limitado |
| CTEs (Ranking) | ✅ WITH RECURSIVE | ❌ Limitado |
| Concorrência | ✅ MVCC superior | ❌ Lock de tabela |
| Índices parciais | ✅ WHERE conditions | ❌ Não |
| Extensões | ✅ pg_stat_statements, uuid-ossp | ❌ Limitado |
| Performance | ✅ Superior em consultas complexas | ✅ Superior em leitura simples |

Para EAD com rankings, gamificação e analytics, PostgreSQL é a escolha técnica superior.

## Padrões Arquiteturais

### Clean Architecture (Django)

```
┌─────────────────────────────────────────────┐
│                 Presentation                │
│            (Views, Serializers)             │
├─────────────────────────────────────────────┤
│                  Application                │
│         (Services, Use Cases, Tasks)        │
├─────────────────────────────────────────────┤
│                   Domain                    │
│          (Models, Business Logic)           │
├─────────────────────────────────────────────┤
│                 Infrastructure              │
│   (Repositories, External APIs, Storage)    │
└─────────────────────────────────────────────┘
```

### Fluxo de Dados

```
Request → Nginx → Gunicorn → Middleware → URL Router → View
    → Permission Check → Serializer Validation
    → Service Layer (business logic)
    → Database/Cache/External API
    → Response → Serializer → JSON Response
```

### Estratégia de Cache

```
┌───────────────────────────────────────────────┐
│            Cache Strategy                     │
├───────────────────────────────────────────────┤
│ Nível 1: Browser Cache (Service Worker)       │
│   - Static assets: 1 ano                      │
│   - API responses: Network First              │
├───────────────────────────────────────────────┤
│ Nível 2: Redis Cache (Django)                 │
│   - Course list: 5 min                        │
│   - Category tree: 1 hour                     │
│   - User profile: 30 min                      │
│   - Leaderboard: 15 min                       │
│   - Blog posts: 1 hour                        │
├───────────────────────────────────────────────┤
│ Nível 3: Database (Materialized Views)        │
│   - Course analytics: refresh 1h              │
│   - Leaderboard: refresh 1h                   │
│   - Revenue reports: refresh 1h               │
└───────────────────────────────────────────────┘
```

## Modelo de Dados (Principais Entidades)

```
User ──1:N──▶ Enrollment ──N:1── Course ──1:N── Module ──1:N── Lesson
 │                │                                     │
 │                │                              LessonProgress
 │                │
 │         Certificate ──N:1── CertificateTemplate
 │
 │──1:1── Streak
 │──1:N── XpTransaction ──N:1── Level
 │──N:N── Achievement (via UserAchievement)
 │──1:N── Payment ──N:1── Subscription
 │──1:N── Order ──N:1── Coupon
 │──1:N── SupportTicket ──1:N── TicketMessage
 │──1:N── Notification
 │──1:N── Review (Course)
```

## Segurança

### Camadas de Segurança

```
1. Network: WAF (CloudFront) + DDoS Protection
2. Transport: TLS 1.3 (Let's Encrypt)
3. Proxy: Nginx (rate limiting, IP filtering)
4. Application: Django Security Middleware
5. Authentication: JWT + Refresh Tokens
6. Authorization: DRF Permissions (RBAC)
7. Input: Serializer Validation + Sanitization
8. Database: Parameterized Queries (ORM)
9. Storage: Encryption at rest (S3/AES-256)
10. Monitoring: Sentry + Audit Logs
```

### Rate Limiting por Endpoint

| Endpoint | Rate |
|----------|------|
| /api/v1/auth/login/ | 5/min |
| /api/v1/auth/register/ | 3/min |
| /api/v1/payments/ | 20/min |
| /api/v1/courses/{id}/enroll/ | 10/h |
| /api/v1/support/contact/ | 1/min |
| General API | 100/h (anon) / 1000/h (auth) |

## Performance

### Otimizações

1. **Database**: Índices compostos, materialized views, connection pooling (60s)
2. **Cache**: Redis para queries frequentes, cache headers no frontend
3. **Frontend**: Code splitting (manual chunks), lazy loading, PWA cache
4. **Assets**: Cloudinary para imagens, CDN para estáticos
5. **API**: select_related, prefetch_related, paginação obrigatória
6. **Tarefas**: Celery para operações pesadas (PDF, emails, backups)

### Métricas de Performance Esperadas

| Operação | Tempo Esperado |
|----------|---------------|
| Page load (frontend) | < 2s |
| API response (simples) | < 100ms |
| API response (com JOINs) | < 300ms |
| PDF Certificate generation | < 5s (async) |
| Email sending | < 3s (async) |
| Database query (indexada) | < 50ms |
| Full-text search | < 200ms |

## Escalabilidade

### Horizontal Scaling

```
Frontend:    CloudFront CDN → Multi-region
Backend:     ECS Fargate → Auto-scaling (2-10 tasks)
Database:    RDS → Read Replicas (1-3)
Cache:       ElastiCache → Cluster Mode (1-6 shards)
Queue:       Celery → Auto-scaling workers
```

### Vertical Scaling

```
API:         Gunicorn workers = 2 * CPU cores
Database:    Instance class upgrade (db.t3.medium → r6g.large)
Redis:       Node type upgrade (cache.t3.micro → cache.r6g.large)
```

## Custos Operacionais

| Serviço | Dev/Mês | Prod/Mês |
|---------|---------|----------|
| VPS/Docker | $15 (Hostinger) | $80 (VPS Bus.) |
| Database | Local | $150 (RDS) |
| Redis | Local | $30 (ElastiCache) |
| Storage | Local | $5 (S3) |
| Email | Free tier | $20 (SendGrid) |
| Monitoring | Free | $30 (Sentry) |
| **Total** | **$15/mês** | **~$315/mês** |
