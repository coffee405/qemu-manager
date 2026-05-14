# QEMU Manager — Rancher UI Extension

## Project Overview

A Rancher UI Extension (plugin) for managing QEMU/KVM virtual machines on a single KVM host through the Rancher dashboard. The extension communicates with a Go Gin backend API running on the KVM host that wraps libvirt/virsh commands.

## Technology Stack

| Category | Technology | Version/Details |
|----------|-----------|-----------------|
| **Framework** | Rancher Shell (`@rancher/shell`) | `^3.0.11` |
| **UI Framework** | Vue 3 (Options API, single-file components) | Via `@rancher/shell` |
| **Language** | TypeScript + JavaScript | TS strict mode, ES2018 target |
| **Build Tool** | Vue CLI 5 (`@vue/cli-service`) | `~5.0.0` |
| **Package Manager** | Yarn (node-modules linker) | `.yarnrc.yml` configured |
| **Node.js** | v24+ | `.nvmrc` = `24` |
| **Linting** | ESLint + TypeScript ESLint + Vue ESLint | Standard + Vue3 recommended |
| **CSS** | Rancher Dashboard CSS utilities | Via `@rancher/shell` |
| **State** | Vuex (via Rancher Shell store) | `plugin.DSL(store, name)` |
| **Models** | SteveModel (`@shell/plugins/steve/steve-class`) | Extend for custom resources |
| **i18n** | Rancher Shell translation system | `l10n/` directory |
| **Publishing** | GitHub Actions → Helm Charts + ECI | Workflows in `.github/workflows/` |
| **Backend** | Go Gin framework | REST API on KVM host |
| **Target Rancher** | >= 2.10.0, UI Extensions >= 3.0.0 | Defined in `package.json` annotations |

## Project Structure

```
qemu-manager/
├── pkg/
│   └── qemu-manager/          # Extension package
│       ├── index.ts           # Entry point — registers plugin
│       ├── product.ts         # Product/navigation registration
│       ├── package.json       # Extension metadata
│       ├── routing/           # Vue route definitions
│       ├── pages/             # Vue page components
│       ├── models/            # SteveModel subclasses
│       ├── list/              # Custom list views (auto-imported)
│       ├── detail/            # Custom detail views (auto-imported)
│       ├── edit/              # Custom edit views (auto-imported)
│       └── l10n/              # Translation strings
├── .github/workflows/         # CI/CD (Helm + ECI publishing)
├── package.json               # Root dev app config
├── vue.config.js              # Vue CLI config (delegates to @rancher/shell)
├── tsconfig.json              # TypeScript config
└── CLAUDE.md                  # This file
```

## Key Commands

```bash
# Install dependencies
yarn install

# Run development server (requires Rancher backend)
API=<rancher-url> yarn dev
# Opens at https://127.0.0.1:8005

# Build the extension package
yarn build-pkg qemu-manager

# Serve built packages for developer load
yarn serve-pkgs

# Publish as Helm chart
yarn publish-pkgs -s "org/repo" -b "main"
```

## Rancher Extension Key Concepts

### Plugin Entry (`index.ts`)
- Receives `IPlugin` interface — main API surface
- `importTypes(plugin)` — auto-scans `models/`, `detail/`, `edit/`, `list/`, `l10n/` directories
- `plugin.addProduct(require('./product'))` — registers navigation product
- `plugin.addRoutes(...)` — adds Vue routes

### Product Registration (`product.ts`)
- Uses `plugin.DSL(store, productName)` to get DSL object
- `product({...})` — registers product in sidebar with icon, store, weight
- `basicType([...])` — registers resource types visible in navigation
- `configureType(...)` — set creatable/editable/removable flags
- `headers(...)` — define table columns

### Models (`models/`)
- Files named after the resource type (e.g., `qemu-vm.ts` → type `qemu-vm`)
- Extend `SteveModel` from `@shell/plugins/steve/steve-class`
- Override `_availableActions`, `canDelete`, `detailLocation`, etc.

### Auto-imported Directories
- `chart/` — Helm install custom UI
- `cloud-credential/` — Cloud credential forms
- `detail/` — Custom detail views (file = resource type name)
- `edit/` — Custom edit/create forms (file = resource type name)
- `list/` — Custom list views (file = resource type name)
- `models/` — SteveModel subclasses (file = resource type name)
- `l10n/` — Translation YAML files
- `dialog/` — Custom modal components
- `formatters/` — Data formatting components

### Store Access
Three store namespaces: `cluster`, `management`, `rancher`
```js
// Fetch resources
this.$store.dispatch('management/findAll', { type: 'my-resource' });
this.$store.dispatch('management/find', { type: 'my-resource', id: 'xyz' });

// Access cached resources
this.$store.getters['management/all']('my-resource');
this.$store.getters['management/byId']('my-resource', 'xyz');
```

## Backend API (Go Gin)

The extension communicates with a Go Gin HTTP server on the KVM host:

```
GET    /api/v1/server              — KVM host status/info
GET    /api/v1/vms                 — List all VMs
GET    /api/v1/vms/:id             — Get VM details
POST   /api/v1/vms                 — Create VM
PUT    /api/v1/vms/:id             — Update VM config
DELETE /api/v1/vms/:id             — Delete VM
POST   /api/v1/vms/:id/start       — Start VM
POST   /api/v1/vms/:id/stop        — Stop VM
POST   /api/v1/vms/:id/restart     — Restart VM
GET    /api/v1/vms/:id/console     — VNC/SPICE console info
```

## Development Workflow

- **每次修改前创建独立分支**：使用描述性的分支名（如 `feature/vm-console`、`fix/routing-config`），不要直接在 `main` 分支上开发
- **完成后提交并推送**：commit message 使用英文，简洁描述修改内容
- **在 CLAUDE.md 有变更时同步更新记忆系统** (`memory/` 目录)

## Development Guidelines

**在进行任何 Rancher 扩展开发时，必须优先参考项目中的 `rancher插件开发手册.md`**，该手册是从 Rancher 官方文档完整翻译整理的中文开发指南，涵盖所有 Extensions API、路由模式、LocationConfig、发布流程等。所有代码实现应符合手册中的 API 规范和最佳实践。

## Documentation Links

- [Getting Started](https://extensions.rancher.io/extensions/next/extensions-getting-started)
- [Folder Structure](https://extensions.rancher.io/extensions/next/folder-structure)
- [Publishing](https://extensions.rancher.io/extensions/next/publishing)
