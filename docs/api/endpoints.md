# Documentação da API BissauCursos

## Base URL

- **Desenvolvimento:** `http://localhost:8000/api/v1`
- **Produção:** `https://api.bissaucursos.com/api/v1`

## Autenticação

A API usa JWT (JSON Web Tokens) para autenticação.

### Obter Token
```http
POST /api/v1/auth/login/
Content-Type: application/json

{
  "email": "aluno@email.com",
  "password": "senha123"
}

Response 200:
{
  "access": "eyJ0eXAiOiJKV1Qi...",
  "refresh": "eyJ0eXAiOiJKV1Qi...",
  "user": { ... }
}
```

### Refresh Token
```http
POST /api/v1/auth/token/refresh/
Content-Type: application/json

{
  "refresh": "eyJ0eXAiOiJKV1Qi..."
}
```

### Headers
```
Authorization: Bearer eyJ0eXAiOiJKV1Qi...
Content-Type: application/json
X-CSRFToken: [se necessário]
```

### Respostas Padrão

**Sucesso:**
```json
{
  "success": true,
  "data": { ... },
  "count": 100,
  "next": "https://api.bissaucursos.com/api/v1/cursos/?page=2",
  "previous": null
}
```

**Erro:**
```json
{
  "success": false,
  "error": {
    "code": "validation_error",
    "message": "Dados inválidos",
    "details": {
      "email": ["Este campo é obrigatório."]
    }
  }
}
```

---

## Endpoints por Módulo

### Autenticação (`/api/v1/auth/`)

| Método | Endpoint | Descrição | Autenticação |
|--------|----------|-----------|-------------|
| POST | `/register/` | Registrar novo usuário | Não |
| POST | `/login/` | Login | Não |
| POST | `/logout/` | Logout (blacklist token) | Sim |
| POST | `/token/refresh/` | Refresh token | Não |
| POST | `/token/verify/` | Verificar token | Não |
| GET | `/me/` | Dados do usuário logado | Sim |
| PATCH | `/me/` | Atualizar perfil | Sim |
| POST | `/password/change/` | Alterar senha | Sim |
| POST | `/password/reset/` | Solicitar reset de senha | Não |
| POST | `/password/reset/confirm/` | Confirmar reset | Não |
| POST | `/social/google/` | Login Google | Não |
| POST | `/social/facebook/` | Login Facebook | Não |
| POST | `/social/apple/` | Login Apple | Não |
| POST | `/email/verify/` | Verificar email | Sim |
| POST | `/2fa/setup/` | Configurar 2FA | Sim |
| POST | `/2fa/verify/` | Verificar 2FA | Sim |
| DELETE | `/delete/` | Deletar conta | Sim |

### Cursos (`/api/v1/courses/`)

| Método | Endpoint | Descrição | Autenticação |
|--------|----------|-----------|-------------|
| GET | `/categories/` | Listar categorias | Não |
| GET | `/categories/{id}/` | Detalhe categoria | Não |
| GET | `/` | Listar cursos (filtros) | Não |
| GET | `/{slug}/` | Detalhe do curso | Não |
| POST | `/{slug}/enroll/` | Matricular-se | Sim (aluno) |
| POST | `/{slug}/progress/mark_complete/` | Marcar aula completa | Sim (aluno) |
| GET | `/{slug}/progress/` | Ver progresso | Sim (aluno) |
| POST | `/{slug}/reviews/` | Adicionar avaliação | Sim (aluno) |
| POST | `/{slug}/favorite/` | Favoritar curso | Sim |

**Filtros para GET /courses/:**
- `?category=1` - Por categoria
- `?level=beginner` - Por nível
- `?language=pt` - Por idioma
- `?search=kriol` - Busca textual
- `?is_free=true` - Grátis
- `?min_price=0&max_price=100` - Faixa de preço
- `?ordering=-enrollments` - Ordenação

### Matrículas (`/api/v1/enrollments/`)

| Método | Endpoint | Descrição | Autenticação |
|--------|----------|-----------|-------------|
| GET | `/` | Listar matrículas do usuário | Sim |
| GET | `/{id}/` | Detalhe matrícula | Sim |

### Pagamentos (`/api/v1/payments/`)

| Método | Endpoint | Descrição | Autenticação |
|--------|----------|-----------|-------------|
| POST | `/create-intent/` | Criar intenção de pagamento | Sim |
| GET | `/methods/` | Listar métodos disponíveis | Não |
| GET | `/` | Listar pagamentos | Sim |
| GET | `/{id}/` | Detalhe pagamento | Sim |
| POST | `/subscriptions/` | Criar assinatura | Sim |
| GET | `/subscriptions/` | Listar assinaturas | Sim |
| POST | `/coupons/validate/` | Validar cupom | Sim |

### Certificados (`/api/v1/certificates/`)

| Método | Endpoint | Descrição | Autenticação |
|--------|----------|-----------|-------------|
| GET | `/` | Listar certificados | Sim |
| GET | `/{id}/` | Baixar certificado PDF | Sim |
| POST | `/verify/` | Verificar certificado (público) | Não |
| POST | `/generate/` | Gerar certificado | Sim |

### Gamificação (`/api/v1/gamification/`)

| Método | Endpoint | Descrição | Autenticação |
|--------|----------|-----------|-------------|
| GET | `/dashboard/` | Dashboard de gamificação | Sim |
| GET | `/achievements/` | Listar conquistas | Sim |
| GET | `/achievements/my_progress/` | Progresso do usuário | Sim |
| GET | `/levels/` | Listar níveis | Sim |
| GET | `/leaderboard/` | Ranking | Sim |
| GET | `/leaderboard/my_rank/` | Minha posição | Sim |
| GET | `/goals/` | Metas diárias | Sim |
| POST | `/goals/` | Criar meta | Sim |
| GET | `/streak/` | Streak atual | Sim |
| GET | `/xp-history/` | Histórico de XP | Sim |

### Marketplace (`/api/v1/marketplace/`)

| Método | Endpoint | Descrição | Autenticação |
|--------|----------|-----------|-------------|
| POST | `/checkout/` | Finalizar compra | Sim |
| GET | `/orders/` | Listar pedidos | Sim |
| GET | `/upsells/{course_id}/` | Ver upsells | Não |
| GET | `/affiliate/dashboard/` | Dashboard afiliado | Sim (afiliado) |
| GET | `/affiliate/commissions/` | Comissões | Sim (afiliado) |
| POST | `/affiliate/withdrawals/` | Solicitar saque | Sim (afiliado) |

### Blog (`/api/v1/blog/`)

| Método | Endpoint | Descrição | Autenticação |
|--------|----------|-----------|-------------|
| GET | `/posts/` | Listar posts | Não |
| GET | `/posts/{slug}/` | Detalhe post | Não |
| GET | `/categories/` | Listar categorias | Não |
| GET | `/posts/{slug}/comments/` | Comentários do post | Não |
| POST | `/posts/{slug}/comments/` | Criar comentário | Sim |
| GET | `/featured/` | Posts em destaque | Não |

### Suporte (`/api/v1/support/`)

| Método | Endpoint | Descrição | Autenticação |
|--------|----------|-----------|-------------|
| GET | `/faqs/` | Listar FAQ | Não |
| GET | `/faq-categories/` | Categorias FAQ | Não |
| GET | `/tickets/` | Listar tickets | Sim |
| POST | `/tickets/` | Criar ticket | Sim |
| GET | `/tickets/{id}/messages/` | Mensagens do ticket | Sim |
| POST | `/contact/` | Formulário de contato | Não |

### Notificações (`/api/v1/notifications/`)

| Método | Endpoint | Descrição | Autenticação |
|--------|----------|-----------|-------------|
| GET | `/` | Listar notificações | Sim |
| POST | `/{id}/read/` | Marcar como lida | Sim |
| POST | `/read-all/` | Marcar todas como lidas | Sim |
| GET | `/unread-count/` | Contagem de não lidas | Sim |
| GET | `/preferences/` | Preferências | Sim |
| PATCH | `/preferences/` | Atualizar preferências | Sim |

### Webhooks

| Método | Endpoint | Descrição | Segurança |
|--------|----------|-----------|-----------|
| POST | `/webhooks/stripe/` | Webhook Stripe | Assinatura |
| POST | `/webhooks/paypal/` | Webhook PayPal | Verificação IP |
| POST | `/webhooks/mercadopago/` | Webhook MercadoPago | Assinatura |

---

## Taxas de Limite (Rate Limiting)

| Endpoint | Limite |
|----------|--------|
| API geral (anônimo) | 100/hora |
| API geral (autenticado) | 1000/hora |
| Login | 5/minuto |
| Registro | 3/minuto |
| Pagamentos | 20/minuto |
| Matrícula | 10/hora |
| Contato | 1/minuto |

## Códigos de Erro

| Código | Significado |
|--------|-------------|
| `invalid_credentials` | Email ou senha incorretos |
| `account_locked` | Conta bloqueada por tentativas |
| `email_not_verified` | Email não verificado |
| `validation_error` | Dados inválidos |
| `payment_failed` | Pagamento recusado |
| `insufficient_funds` | Saldo insuficiente |
| `course_already_enrolled` | Já matriculado |
| `certificate_not_found` | Certificado não encontrado |
| `coupon_expired` | Cupom expirado |
| `coupon_limit_reached` | Limite de usos do cupom |
| `subscription_expired` | Assinatura expirada |
| `permission_denied` | Sem permissão |
| `throttled` | Muitas requisições |
| `not_found` | Recurso não encontrado |
| `server_error` | Erro interno do servidor |

## Documentação Interativa (Swagger)

- **Swagger UI:** `https://api.bissaucursos.com/api/docs/swagger/`
- **ReDoc:** `https://api.bissaucursos.com/api/docs/redoc/`
- **Schema JSON:** `https://api.bissaucursos.com/api/docs/schema/`
