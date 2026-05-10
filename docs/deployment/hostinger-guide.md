# Guia de Deploy na Hostinger VPS

## 1. Contratação do Servidor

**Plano recomendado:** VPS Business ou superior
- CPU: 4 vCores
- RAM: 8 GB
- Storage: 200 GB NVMe
- Traffic: 8 TB
- SO: Ubuntu 22.04 LTS

## 2. Acesso Inicial

```bash
ssh root@seu-ip-vps
# Altere a senha no primeiro acesso
passwd
```

## 3. Configuração Inicial do Servidor

```bash
# Atualizar sistema
apt update && apt upgrade -y

# Instalar dependências básicas
apt install -y \
    curl \
    wget \
    git \
    htop \
    net-tools \
    ufw \
    fail2ban \
    unattended-upgrades

# Configurar firewall
ufw default deny incoming
ufw default allow outgoing
ufw allow ssh
ufw allow http
ufw allow https
ufw --force enable

# Configurar fail2ban
cp /etc/fail2ban/jail.conf /etc/fail2ban/jail.local
systemctl enable fail2ban
systemctl start fail2ban

# Configurar atualizações automáticas de segurança
dpkg-reconfigure --priority=low unattended-upgrades
```

## 4. Instalar Docker

```bash
# Instalar Docker
curl -fsSL https://get.docker.com | sh

# Instalar Docker Compose
curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
chmod +x /usr/local/bin/docker-compose

# Verificar instalação
docker --version
docker-compose --version
```

## 5. Clonar e Configurar o Projeto

```bash
# Criar diretório
mkdir -p /opt/bissaucursos
cd /opt/bissaucursos

# Clonar repositório
git clone https://github.com/bissaucursos/bissaucursos.git .

# Configurar ambiente
cp .env.example .env
nano .env  # Preencha todas as variáveis

# Configurar variáveis críticas para produção:
# DJANGO_DEBUG=False
# DJANGO_SECRET_KEY=[gerar chave forte]
# DB_PASSWORD=[senha forte]
# STRIPE_SECRET_KEY=[chave live]
# PAYPAL_MODE=live
```

## 6. Configurar SSL com Let's Encrypt

```bash
# Instalar certbot
apt install -y certbot

# Obter certificado
certbot certonly --webroot \
  -w /var/www/certbot \
  -d bissaucursos.com \
  -d www.bissaucursos.com \
  -d api.bissaucursos.com

# Configurar renovação automática
echo "0 3 * * * root certbot renew --quiet" >> /etc/crontab
```

## 7. Deploy da Aplicação

```bash
# Build e start
docker-compose build
docker-compose up -d

# Verificar logs
docker-compose logs -f

# Executar migrations
docker-compose exec backend python manage.py migrate --noinput

# Setup inicial
docker-compose exec backend python manage.py setup_site

# Seed dados iniciais
docker-compose exec backend python manage.py seed_data

# Coletar estáticos
docker-compose exec backend python manage.py collectstatic --noinput

# Criar superusuário admin
docker-compose exec backend python manage.py createsuperuser
```

## 8. Configurar Backup Automático

O backup roda automaticamente via cron no container de backup.
Para verificar:

```bash
# Verificar logs de backup
docker-compose logs backup

# Listar backups
ls -la database/backups/

# Restaurar backup (se necessário)
gunzip < database/backups/bissaucursos_[data].sql.gz | docker-compose exec -T db psql -U bissaucursos -d bissaucursos
```

## 9. Monitoramento

```bash
# Verificar status dos containers
docker-compose ps

# Verificar uso de recursos
docker stats

# Verificar logs do backend
docker-compose logs --tail=100 backend

# Verificar logs do nginx
docker-compose logs --tail=100 nginx

# Verificar health checks
curl https://api.bissaucursos.com/health/
```

## 10. Manutenção

### Atualizar aplicação

```bash
cd /opt/bissaucursos
git pull
docker-compose build
docker-compose up -d --force-recreate --remove-orphans
docker system prune -f
```

### Renovar SSL manualmente

```bash
docker-compose run --rm certbot renew
docker-compose exec nginx nginx -s reload
```

### Verificar logs de erros

```bash
# Nginx error log
docker-compose exec nginx cat /var/log/nginx/error.log | tail -100

# Django error log
docker-compose exec backend cat /var/log/bissaucursos/app.log | tail -100
```

## 11. Otimizações de Performance

### PostgreSQL

```sql
-- Conectar ao banco
docker-compose exec db psql -U bissaucursos -d bissaucursos

-- Verificar consultas lentas
SELECT query, calls, total_time, mean_time, rows
FROM pg_stat_statements
ORDER BY mean_time DESC
LIMIT 10;

-- Vacuum
VACUUM ANALYZE;
```

### Nginx

```bash
# Testar configuração
docker-compose exec nginx nginx -t

# Verificar conexões ativas
docker-compose exec nginx cat /var/log/nginx/access.log | tail -50
```

## 12. Troubleshooting

### Container não inicia
```bash
docker-compose logs [container_name]
```

### Banco de dados corrompido
```bash
docker-compose exec db psql -U bissaucursos -c "VACUUM FULL VERBOSE;"
```

### SSL expirando
```bash
docker-compose run --rm certbot renew --dry-run
```

### Migrations pendentes
```bash
docker-compose exec backend python manage.py showmigrations
docker-compose exec backend python manage.py migrate
```

### Erro 502 Bad Gateway
```bash
# Verificar se backend está rodando
docker-compose ps backend
# Verificar logs do nginx
docker-compose logs nginx
```

## 13. Segurança Adicional

```bash
# Configurar SSH com chave (desabilitar senha)
ssh-keygen -t ed25519 -C "deploy@bissaucursos.com"
cat ~/.ssh/id_ed25519.pub >> ~/.ssh/authorized_keys
# Editar /etc/ssh/sshd_config: PasswordAuthentication no
systemctl restart sshd

# Configurar Docker para não rodar como root
groupadd docker
usermod -aG docker $USER

# Instalar Docker Bench Security
git clone https://github.com/docker/docker-bench-security.git
cd docker-bench-security
sh docker-bench-security.sh
```
