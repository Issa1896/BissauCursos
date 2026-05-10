# BissauCursos - Plataforma de Ensino da Língua Guineense

![BissauCursos](https://bissaucursos.com/logo.svg)

**BissauCursos** é uma plataforma EAD completa para o ensino do Crioulo Guineense (Kriol), pronta para produção, escalável e segura.

## Stack Tecnológica

| Camada | Tecnologia | Justificativa |
|--------|-----------|---------------|
| **Backend** | Django 5.1 + Django REST Framework | Admin nativo, ORM maduro, segurança integrada, Celery para filas |
| **Frontend** | React 18 + TypeScript + Vite + TailwindCSS | Performance, tipagem, componentização, PWA |
| **Database** | PostgreSQL 16 | JSONB, Full-Text Search, CTEs, índices avançados |
| **Cache** | Redis 7 | Cache, sessões, filas Celery |
| **Queue** | Celery 5.4 | Tarefas assíncronas (certificados, emails, notificações) |
| **Storage** | AWS S3 / Cloudinary | Mídia, backups, arquivos estáticos |
| **Proxy** | Nginx | Reverse proxy, SSL, rate limiting |

## Arquitetura

```
┌─────────────┐     ┌──────────────┐     ┌─────────────┐
│   React     │────▶│   Nginx      │────▶│   Django    │
│   Frontend  │     │   Reverse    │     │   API       │
│   PWA       │     │   Proxy      │     │   REST      │
└─────────────┘     └──────────────┘     └──────┬──────┘
                                                │
                    ┌───────────────────────────┼───────────────────┐
                    │                           │                   │
                    ▼                           ▼                   ▼
            ┌──────────────┐          ┌──────────────┐     ┌──────────────┐
            │  PostgreSQL  │          │    Redis     │     │   Celery     │
            │  Database    │          │   Cache      │     │   Workers    │
            └──────────────┘          └──────────────┘     └──────────────┘
```

## Estrutura do Projeto

```
bissaucursos/
├── backend/           # Django API
│   ├── config/        # Configurações (settings, urls, wsgi, asgi)
│   ├── apps/          # Aplicações Django
│   │   ├── accounts/  # Autenticação, usuários, perfis
│   │   ├── courses/   # Cursos, módulos, aulas, matrículas
│   │   ├── payments/  # Stripe, PayPal, Mercado Pago
│   │   ├── certificates/   # Certificados automáticos
│   │   ├── gamification/   # XP, níveis, conquistas, ranking
│   │   ├── marketplace/    # Checkout, upsells, afiliados
│   │   ├── blog/      # Blog, categorias, comentários
│   │   ├── support/   # FAQ, tickets de suporte
│   │   ├── notifications/  # Notificações, email, push
│   │   └── core/      # Middleware, paginação, utils
│   ├── templates/     # Templates Django
│   ├── requirements/  # Dependências Python
│   └── Dockerfile
├── frontend/          # React SPA
│   ├── src/
│   │   ├── components/    # UI e Layout components
│   │   ├── pages/         # Páginas (institutional, student, admin, auth)
│   │   ├── hooks/         # Custom hooks (useAuth, useApi)
│   │   ├── store/         # Zustand stores (auth, ui)
│   │   ├── lib/           # Axios, utils, constants
│   │   ├── types/         # TypeScript types
│   │   └── styles/        # TailwindCSS globals
│   └── Dockerfile
├── database/          # Scripts SQL e backups
├── infra/nginx/       # Configuração Nginx
├── docker-compose.yml # Orquestração completa
└── .env.example       # Variáveis de ambiente
```

## Funcionalidades

### Site Institucional
- Home premium com design africano moderno
- Landing pages otimizadas para SEO
- Páginas: Sobre, Cursos, Professores, Blog, Contato, FAQ, Preços, Afiliados, Suporte
- LGPD, Privacidade e Termos de Uso
- Schema Markup, Open Graph, Sitemap

### Área do Aluno
- Cadastro e login com Google, Facebook, Apple
- Dashboard com progresso, streak, XP
- Player de vídeo/aulas com módulos
- Trilhas de aprendizado com progresso automático
- Gamificação: níveis, conquistas, ranking semanal/mensal
- Metas diárias e streak de estudos
- Certificados automáticos em PDF com código único verificável
- Fórum, comentários, notas, favoritos
- Notificações em tempo real

### Marketplace
- Compra única e assinatura mensal
- Cupons de desconto
- Programa de afiliados com comissões
- Checkout moderno com upsell e order bump
- Stripe, PayPal e Mercado Pago

### Painel Administrativo
- Dashboard analytics com gráficos
- CRUD completo: alunos, professores, cursos, módulos, aulas
- Gestão de pagamentos, assinaturas, cupons, certificados
- Gestão de afiliados e comissões
- Blog, suporte, logs do sistema
- Controle de permissões e perfis

### Segurança
- JWT + Refresh Tokens
- Proteção CSRF, XSS, SQL Injection
- Rate limiting por endpoint
- Criptografia de dados sensíveis
- Auditoria e logs
- Backup automático do banco
- Headers de segurança (CSP, HSTS, etc.)

## Pré-requisitos

- Docker e Docker Compose
- Node.js 20+ (desenvolvimento)
- Python 3.12+ (desenvolvimento)
- PostgreSQL 16 (desenvolvimento)

## Instalação e Execução

### Desenvolvimento Local

```bash
# Clone o repositório
git clone https://github.com/bissaucursos/bissaucursos.git
cd bissaucursos

# Configure as variáveis de ambiente
cp .env.example .env
# Edite o .env com suas configurações

# Backend
cd backend
python -m venv .venv
source .venv/bin/activate  # Linux/Mac
# .venv\Scripts\Activate   # Windows
pip install -r requirements/dev.txt
python manage.py migrate
python manage.py seed_data
python manage.py runserver

# Frontend (outro terminal)
cd frontend
npm install
npm run dev
```

### Produção com Docker

```bash
# Configure variáveis de ambiente
cp .env.example .env
# Edite .env com configurações de produção

# Build e start todos serviços
docker compose build
docker compose up -d

# Verificar logs
docker compose logs -f

# Migrations e setup inicial
docker compose exec backend python manage.py migrate
docker compose exec backend python manage.py setup_site
docker compose exec backend python manage.py seed_data

# Coletar arquivos estáticos
docker compose exec backend python manage.py collectstatic --noinput
```

### Deploy na Hostinger VPS

```bash
# Conecte-se à VPS
ssh root@seu-ip

# Instale Docker
curl -fsSL https://get.docker.com | sh

# Clone o projeto
git clone https://github.com/bissaucursos/bissaucursos.git /opt/bissaucursos
cd /opt/bissaucursos

# Configure ambiente
cp .env.example .env
nano .env  # Configure todas as variáveis

# Execute
docker compose up -d
```

### Deploy na AWS

1. **ECS (Elastic Container Service)**:
   - Crie um cluster ECS
   - Configure task definitions para cada serviço
   - Use RDS para PostgreSQL
   - Use ElastiCache para Redis
   - Configure Application Load Balancer

2. **EC2 + Docker Compose**:
   - Lance uma EC2 (t3.medium ou superior)
   - Instale Docker e Docker Compose
   - Siga os passos do deploy Hostinger

3. **S3 + CloudFront**:
   - Frontend buildado no S3
   - CloudFront para CDN
   - Certificate Manager para SSL

## Configuração SSL (Let's Encrypt)

```bash
# No servidor com Docker
docker compose run --rm certbot certonly --webroot \
  -w /var/www/certbot \
  -d bissaucursos.com \
  -d www.bissaucursos.com \
  -d api.bissaucursos.com
```

## Testes

```bash
# Backend
cd backend
pytest
pytest --cov=apps --cov-report=html

# Frontend
cd frontend
npm test
npm run test:coverage
```

## Monitoramento

- **Sentry**: Rastreamento de erros
- **Prometheus + Grafana**: Métricas do sistema
- **Nginx Amplify**: Monitoramento do servidor web
- **UptimeRobot**: Monitoramento de uptime

## Variáveis de Ambiente

Veja [.env.example](.env.example) para todas as variáveis necessárias.

Categorias:
- `DJANGO_*` - Configurações Django
- `DB_*` - Banco de dados PostgreSQL
- `STRIPE_*` / `PAYPAL_*` / `MERCADOPAGO_*` - Gateways de pagamento
- `GOOGLE_*` / `FACEBOOK_*` / `APPLE_*` - Autenticação social
- `AWS_*` - Amazon Web Services (S3)
- `CLOUDINARY_*` - Upload de mídia
- `SENDGRID_*` - Email
- `WHATSAPP_*` - WhatsApp Business API
- `SENTRY_*` - Error tracking

## Licença

Todos os direitos reservados © BissauCursos
