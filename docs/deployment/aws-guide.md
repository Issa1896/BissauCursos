# Guia de Deploy na AWS

## Arquitetura AWS

```
CloudFront
    │
    ▼
Application Load Balancer (HTTPS:443)
    │
    ├──▶ ECS Fargate - Frontend (React)
    │
    ├──▶ ECS Fargate - Backend (Django API)
    │
    └──▶ ECS Fargate - Celery Worker
                │
                ▼
    ┌──────────────────────┐
    │   RDS PostgreSQL     │
    │   Multi-AZ (produção)│
    └──────────────────────┘
    ┌──────────────────────┐
    │   ElastiCache Redis  │
    │   Cluster Mode       │
    └──────────────────────┘
    ┌──────────────────────┐
    │   S3 (Static/Media)  │
    └──────────────────────┘
```

## 1. Pré-requisitos

- Conta AWS com permissões administrativas
- AWS CLI configurado
- Domínio registrado (Route 53)
- GitHub Actions configurado

## 2. Infraestrutura como Código (Terraform)

Crie `infra/terraform/main.tf`:

```hcl
provider "aws" {
  region = "sa-east-1"
}

# VPC
resource "aws_vpc" "main" {
  cidr_block           = "10.0.0.0/16"
  enable_dns_hostnames = true
  enable_dns_support   = true
  tags = { Name = "bissaucursos-vpc" }
}

# Subnets
resource "aws_subnet" "public" {
  count                   = 2
  vpc_id                  = aws_vpc.main.id
  cidr_block              = "10.0.${count.index}.0/24"
  availability_zone       = data.aws_availability_zones.available.names[count.index]
  map_public_ip_on_launch = true
  tags = { Name = "bissaucursos-public-${count.index}" }
}

resource "aws_subnet" "private" {
  count             = 2
  vpc_id            = aws_vpc.main.id
  cidr_block        = "10.0.${count.index + 10}.0/24"
  availability_zone = data.aws_availability_zones.available.names[count.index]
  tags = { Name = "bissaucursos-private-${count.index}" }
}

# RDS PostgreSQL
resource "aws_db_instance" "main" {
  identifier           = "bissaucursos-db"
  engine               = "postgres"
  engine_version       = "16.3"
  instance_class       = "db.t3.medium"
  allocated_storage    = 100
  storage_encrypted    = true
  storage_type         = "gp3"
  db_name              = "bissaucursos"
  username             = "bissaucursos"
  password             = var.db_password
  multi_az             = true
  backup_retention_period = 30
  backup_window        = "03:00-04:00"
  maintenance_window   = "sun:04:00-sun:05:00"
  skip_final_snapshot  = false
  deletion_protection  = true
  vpc_security_group_ids = [aws_security_group.rds.id]
  db_subnet_group_name = aws_db_subnet_group.main.name
  tags = { Name = "bissaucursos-rds" }
}

# ElastiCache Redis
resource "aws_elasticache_replication_group" "main" {
  replication_group_id = "bissaucursos-redis"
  description          = "Redis cache for BissauCursos"
  node_type            = "cache.t3.micro"
  num_cache_clusters   = 2
  parameter_group_name = "default.redis7"
  port                 = 6379
  automatic_failover_enabled = true
  multi_az_enabled     = true
  security_group_ids   = [aws_security_group.redis.id]
  subnet_group_name    = aws_elasticache_subnet_group.main.name
  tags = { Name = "bissaucursos-redis" }
}

# S3 Buckets
resource "aws_s3_bucket" "static" {
  bucket = "bissaucursos-static"
  tags   = { Name = "bissaucursos-static" }
}

resource "aws_s3_bucket" "media" {
  bucket = "bissaucursos-media"
  tags   = { Name = "bissaucursos-media" }
}

resource "aws_s3_bucket" "backups" {
  bucket = "bissaucursos-backups"
  tags   = { Name = "bissaucursos-backups" }
}

# ECS Cluster
resource "aws_ecs_cluster" "main" {
  name = "bissaucursos-cluster"
  setting {
    name  = "containerInsights"
    value = "enabled"
  }
}

# Application Load Balancer
resource "aws_lb" "main" {
  name               = "bissaucursos-alb"
  internal           = false
  load_balancer_type = "application"
  security_groups    = [aws_security_group.alb.id]
  subnets           = aws_subnet.public[*].id
  tags = { Name = "bissaucursos-alb" }
}

# CloudFront
resource "aws_cloudfront_distribution" "main" {
  enabled             = true
  aliases             = ["bissaucursos.com", "www.bissaucursos.com"]
  default_root_object = "index.html"

  origin {
    domain_name = aws_lb.main.dns_name
    origin_id   = "bissaucursos-origin"
    custom_origin_config {
      http_port              = 80
      https_port             = 443
      origin_protocol_policy = "https-only"
      origin_ssl_protocols   = ["TLSv1.2"]
    }
  }

  default_cache_behavior {
    allowed_methods  = ["GET", "HEAD", "OPTIONS", "PUT", "POST", "PATCH", "DELETE"]
    cached_methods   = ["GET", "HEAD", "OPTIONS"]
    target_origin_id = "bissaucursos-origin"

    forwarded_values {
      query_string = true
      cookies {
        forward = "all"
      }
    }

    viewer_protocol_policy = "redirect-to-https"
    min_ttl                = 0
    default_ttl            = 3600
    max_ttl                = 86400
  }

  price_class = "PriceClass_100"

  viewer_certificate {
    acm_certificate_arn = aws_acm_certificate.main.arn
    ssl_support_method  = "sni-only"
  }

  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }

  tags = { Name = "bissaucursos-cdn" }
}
```

## 3. Deploy Manual via Docker Compose na EC2

```bash
# Lançar EC2 (t3.medium, Ubuntu 22.04, 50GB gp3)
# Security Group: HTTP(80), HTTPS(443), SSH(22)

# Conectar
ssh -i ~/.ssh/aws-key.pem ubuntu@ec2-ip

# Instalar Docker
sudo apt update && sudo apt upgrade -y
sudo apt install -y docker.io docker-compose
sudo systemctl enable docker
sudo usermod -aG docker $USER

# Configurar
git clone https://github.com/bissaucursos/bissaucursos.git /opt/bissaucursos
cd /opt/bissaucursos
cp .env.example .env
nano .env  # Configurar com valores AWS

# Subir
docker-compose -f docker-compose.aws.yml up -d
```

## 4. Deploy via ECS Fargate

### Task Definitions

**backend-task.json:**
```json
{
  "family": "bissaucursos-backend",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "1024",
  "memory": "2048",
  "executionRoleArn": "arn:aws:iam::ACCOUNT:role/ecsTaskExecutionRole",
  "containerDefinitions": [
    {
      "name": "backend",
      "image": "ACCOUNT.dkr.ecr.sa-east-1.amazonaws.com/bissaucursos-backend:latest",
      "portMappings": [{ "containerPort": 8000, "protocol": "tcp" }],
      "environment": [
        { "name": "DJANGO_SETTINGS_MODULE", "value": "config.settings.production" },
        { "name": "DB_HOST", "value": "bissaucursos-db.XXXXX.rds.amazonaws.com" },
        { "name": "REDIS_URL", "value": "redis://bissaucursos-redis.XXXXX.ng.0001.sae1.cache.amazonaws.com:6379/1" }
      ],
      "secrets": [
        { "name": "DJANGO_SECRET_KEY", "valueFrom": "arn:aws:ssm:sa-east-1:ACCOUNT:parameter/bissaucursos/DJANGO_SECRET_KEY" },
        { "name": "DB_PASSWORD", "valueFrom": "arn:aws:ssm:sa-east-1:ACCOUNT:parameter/bissaucursos/DB_PASSWORD" },
        { "name": "STRIPE_SECRET_KEY", "valueFrom": "arn:aws:ssm:sa-east-1:ACCOUNT:parameter/bissaucursos/STRIPE_SECRET_KEY" }
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/bissaucursos-backend",
          "awslogs-region": "sa-east-1",
          "awslogs-stream-prefix": "backend"
        }
      }
    }
  ]
}
```

## 5. Secrets Management (AWS SSM Parameter Store)

```bash
# Armazenar secrets
aws ssm put-parameter \
    --name "/bissaucursos/DJANGO_SECRET_KEY" \
    --value "sua-chave-super-secreta" \
    --type "SecureString" \
    --region sa-east-1

aws ssm put-parameter \
    --name "/bissaucursos/DB_PASSWORD" \
    --value "sua-senha-do-banco" \
    --type "SecureString" \
    --region sa-east-1

# Listar secrets
aws ssm get-parameters-by-path \
    --path "/bissaucursos/" \
    --with-decryption \
    --region sa-east-1
```

## 6. CI/CD com GitHub Actions + ECR

```yaml
# Adicionar ao .github/workflows/deploy-aws.yml
deploy-aws:
  runs-on: ubuntu-latest
  steps:
    - uses: actions/checkout@v4
    
    - name: Configure AWS credentials
      uses: aws-actions/configure-aws-credentials@v4
      with:
        aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
        aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
        aws-region: sa-east-1
    
    - name: Login to Amazon ECR
      id: login-ecr
      uses: aws-actions/amazon-ecr-login@v2
    
    - name: Build, tag, and push image to Amazon ECR
      env:
        ECR_REGISTRY: ${{ steps.login-ecr.outputs.registry }}
        ECR_REPOSITORY: bissaucursos-backend
        IMAGE_TAG: ${{ github.sha }}
      run: |
        docker build -t $ECR_REGISTRY/$ECR_REPOSITORY:$IMAGE_TAG ./backend
        docker push $ECR_REGISTRY/$ECR_REPOSITORY:$IMAGE_TAG
    
    - name: Deploy to ECS
      run: |
        aws ecs update-service \
          --cluster bissaucursos-cluster \
          --service bissaucursos-backend \
          --force-new-deployment
```

## 7. Custos Mensais Estimados

| Serviço | Configuração | Custo Mensal |
|---------|--------------|--------------|
| RDS PostgreSQL | db.t3.medium, Multi-AZ | ~$150 |
| ElastiCache Redis | cache.t3.micro, 2 nós | ~$30 |
| ECS Fargate | 2 tasks (1GB/2GB) | ~$80 |
| Application Load Balancer | 1 ALB | ~$25 |
| CloudFront | CDN | ~$15 |
| S3 | 50GB storage | ~$5 |
| Route 53 | Domínio + DNS | ~$5 |
| **Total** | | **~$310/mês** |

## 8. Escalabilidade

### Auto Scaling
```bash
# Configurar auto-scaling para ECS
aws application-autoscaling register-scalable-target \
    --service-namespace ecs \
    --resource-id service/bissaucursos-cluster/bissaucursos-backend \
    --scalable-dimension ecs:service:DesiredCount \
    --min-capacity 2 \
    --max-capacity 10

# Scaling policy por CPU
aws application-autoscaling put-scaling-policy \
    --policy-name cpu-scaling \
    --service-namespace ecs \
    --resource-id service/bissaucursos-cluster/bissaucursos-backend \
    --scalable-dimension ecs:service:DesiredCount \
    --policy-type TargetTrackingScaling \
    --target-tracking-scaling-policy-configuration \
        '{"TargetValue": 70.0, "PredefinedMetricSpecification": {"PredefinedMetricType": "ECSServiceAverageCPUUtilization"}}'
```

### RDS Read Replicas
```bash
# Criar read replica para consultas pesadas
aws rds create-db-instance-read-replica \
    --db-instance-identifier bissaucursos-db-read \
    --source-db-instance-identifier bissaucursos-db \
    --db-instance-class db.t3.small \
    --region sa-east-1
```
