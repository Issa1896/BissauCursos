# Guia de Configuração do VSCode para BissauCursos

## Extensões Recomendadas

### Obrigatórias
- **Python** (ms-python.python) - Suporte Python
- **Pylance** (ms-python.vscode-pylance) - Type checking
- **Django** (batisteo.vscode-django) - Templates Django
- **ESLint** (dbaeumer.vscode-eslint) - Lint JavaScript/TypeScript
- **Prettier** (esbenp.prettier-vscode) - Formatador de código
- **Tailwind CSS IntelliSense** (bradlc.vscode-tailwindcss) - Autocomplete Tailwind
- **TypeScript + JavaScript** (ms-vscode.vscode-typescript-next)
- **ES7+ React/Redux/React-Native snippets** (dsznajder.es7-react-js-snippets)

### Recomendadas
- **Docker** (ms-azuretools.vscode-docker) - Gerenciamento Docker
- **PostgreSQL** (ckolkman.vscode-postgres) - Conexão com banco
- **GitLens** (eamodio.gitlens) - Blame e histórico Git
- **Error Lens** (usernamehw.errorlens) - Erros inline
- **Material Icon Theme** (pkief.material-icon-theme) - Ícones
- **Thunder Client** (rangav.vscode-thunder-client) - Testar APIs
- **REST Client** (humao.rest-client) - Testar APIs via .http
- **Todo Tree** (Gruntfuggly.todo-tree) - Gerenciar TODOs
- **GitHub Actions** (cschleiden.vscode-github-actions) - CI/CD
- **YAML** (redhat.vscode-yaml) - Suporte YAML

## Configuração do Workspace

Crie `.vscode/settings.json` na raiz do projeto:

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": "explicit",
    "source.organizeImports": "explicit"
  },
  "editor.rulers": [88, 100, 120],
  "editor.tabSize": 2,
  "editor.insertSpaces": true,
  "files.eol": "\n",
  "files.trimTrailingWhitespace": true,
  "files.insertFinalNewline": true,

  "python.defaultInterpreterPath": "backend/.venv/bin/python",
  "python.linting.enabled": true,
  "python.linting.ruffEnabled": true,
  "python.formatting.provider": "black",
  "python.formatting.blackArgs": ["--line-length", "88"],
  "python.sortImports.args": ["--profile", "black"],
  "[python]": {
    "editor.tabSize": 4,
    "editor.defaultFormatter": "ms-python.python"
  },

  "typescript.updateImportsOnFileMove.enabled": "always",
  "javascript.updateImportsOnFileMove.enabled": "always",
  "typescript.preferences.importModuleSpecifier": "non-relative",
  "typescript.suggest.autoImports": true,
  "javascript.suggest.autoImports": true,

  "tailwindCSS.experimental.classRegex": [
    ["cn\\(([^)]*)\\)", "[\"'`]([^\"'`]*)[\"'`]"]
  ],
  "tailwindCSS.includeLanguages": {
    "typescript": "javascript",
    "typescriptreact": "javascript"
  },

  "files.associations": {
    "*.css": "tailwindcss"
  },

  "emmet.includeLanguages": {
    "typescriptreact": "html"
  },
  "emmet.syntaxProfiles": {
    "javascript": "jsx",
    "typescript": "tsx"
  },

  "search.exclude": {
    "**/node_modules": true,
    "**/.venv": true,
    "**/dist": true,
    "**/staticfiles": true,
    "**/media": true,
    "**/*.pyc": true,
    "**/__pycache__": true
  },

  "files.watcherExclude": {
    "**/node_modules/**": true,
    "**/.venv/**": true,
    "**/dist/**": true
  },

  "debug.javascript.autoAttachFilter": "disabled",
  "debug.toolBarLocation": "floating"
}
```

## Atalhos de Teclado Customizados

Crie `.vscode/keybindings.json`:

```json
[
  { "key": "ctrl+shift+d", "command": "workbench.view.debug" },
  { "key": "ctrl+shift+t", "command": "workbench.action.terminal.new" },
  { "key": "ctrl+alt+n", "command": "workbench.action.terminal.sendSequence", "args": { "text": "npm run dev\n" } },
  { "key": "ctrl+alt+p", "command": "workbench.action.terminal.sendSequence", "args": { "text": "python manage.py runserver\n" } },
  { "key": "ctrl+alt+t", "command": "workbench.action.terminal.sendSequence", "args": { "text": "pytest\n" } },
  { "key": "ctrl+alt+m", "command": "workbench.action.terminal.sendSequence", "args": { "text": "python manage.py makemigrations\n" } },
  { "key": "ctrl+alt+g", "command": "workbench.action.terminal.sendSequence", "args": { "text": "git status\n" } }
]
```

## Launch Configurations

Crie `.vscode/launch.json`:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Django Backend",
      "type": "python",
      "request": "launch",
      "program": "${workspaceFolder}/backend/manage.py",
      "args": ["runserver", "0.0.0.0:8000"],
      "django": true,
      "python": "${workspaceFolder}/backend/.venv/bin/python",
      "env": {
        "DJANGO_SETTINGS_MODULE": "config.settings.local"
      }
    },
    {
      "name": "React Frontend",
      "type": "chrome",
      "request": "launch",
      "url": "http://localhost:3000",
      "webRoot": "${workspaceFolder}/frontend/src",
      "sourceMapPathOverrides": {
        "webpack:///./src/*": "${webRoot}/*"
      }
    },
    {
      "name": "Run Tests (Backend)",
      "type": "python",
      "request": "launch",
      "module": "pytest",
      "args": ["backend/", "-v"],
      "console": "integratedTerminal",
      "env": {
        "DJANGO_SETTINGS_MODULE": "config.settings.test"
      }
    },
    {
      "name": "Celery Worker",
      "type": "python",
      "request": "launch",
      "module": "celery",
      "args": ["-A", "config", "worker", "-l", "info"],
      "console": "integratedTerminal",
      "env": {
        "DJANGO_SETTINGS_MODULE": "config.settings.local"
      }
    }
  ],
  "compounds": [
    {
      "name": "Full Stack",
      "configurations": ["Django Backend", "React Frontend"]
    }
  ]
}
```

## Tasks

Crie `.vscode/tasks.json`:

```json
{
  "version": "2.0.0",
  "tasks": [
    {
      "label": "Backend Dev Server",
      "type": "shell",
      "command": "cd backend && python manage.py runserver",
      "problemMatcher": [],
      "group": "none"
    },
    {
      "label": "Frontend Dev Server",
      "type": "shell",
      "command": "cd frontend && npm run dev",
      "problemMatcher": [],
      "group": "none"
    },
    {
      "label": "Docker Compose Up",
      "type": "shell",
      "command": "docker compose up -d",
      "problemMatcher": [],
      "group": "none"
    },
    {
      "label": "Docker Compose Down",
      "type": "shell",
      "command": "docker compose down",
      "problemMatcher": [],
      "group": "none"
    },
    {
      "label": "Run Migrations",
      "type": "shell",
      "command": "cd backend && python manage.py migrate",
      "problemMatcher": [],
      "group": "none"
    },
    {
      "label": "Make Migrations",
      "type": "shell",
      "command": "cd backend && python manage.py makemigrations",
      "problemMatcher": [],
      "group": "none"
    },
    {
      "label": "Seed Data",
      "type": "shell",
      "command": "cd backend && python manage.py seed_data",
      "problemMatcher": [],
      "group": "none"
    },
    {
      "label": "Run All Tests",
      "type": "shell",
      "command": "cd backend && pytest && cd ../frontend && npm test",
      "problemMatcher": [],
      "group": "test"
    },
    {
      "label": "Collect Static",
      "type": "shell",
      "command": "cd backend && python manage.py collectstatic --noinput",
      "problemMatcher": [],
      "group": "none"
    }
  ]
}
```

## Recomendações para Produtividade

1. **Split Terminal**: Abra 3 terminais (backend, frontend, git/docker)
2. **Multi-root Workspace**: Adicione `backend/` e `frontend/` como pastas separadas se preferir
3. **Settings Sync**: Use GitHub para sincronizar configurações entre máquinas
4. **Snippets**: Crie snippets customizados para componentes React e serializers Django
5. **Live Share**: Use para pair programming com a equipe
