# Rancher UI 扩展（插件）开发手册

> 本手册基于 Rancher 官方文档整理，涵盖从入门到发布的完整扩展开发流程。
> 官方文档地址：https://extensions.rancher.io/extensions/next/home
> 示例代码仓库：https://github.com/rancher/ui-plugin-examples

---

## 目录

1. [概述](#1-概述)
2. [环境准备](#2-环境准备)
3. [版本兼容性对照表](#3-版本兼容性对照表)
4. [快速开始](#4-快速开始)
5. [项目目录结构](#5-项目目录结构)
6. [配置文件详解](#6-配置文件详解)
7. [Extensions API 详解](#7-extensions-api-详解)
8. [LocationConfig 详解](#8-locationconfig-详解)
9. [路由与导航](#9-路由与导航)
10. [Shell API](#10-shell-api)
11. [集群配置扩展](#11-集群配置扩展)
12. [高级主题](#12-高级主题)
13. [发布与分发](#13-发布与分发)
14. [性能优化](#14-性能优化)
15. [已知问题与故障排除](#15-已知问题与故障排除)
16. [使用案例与示例](#16-使用案例与示例)
17. [变更日志](#17-变更日志)

---

## 1. 概述

### 什么是 Rancher UI 扩展？

Rancher UI 扩展（Extension）是一个**打包的 Vue 库**，为 Rancher UI 提供额外的功能，用于扩展和增强 Rancher 管理界面。

> **关键理解**：根据官方文档定义，Rancher 扩展本质上是**纯前端的 Vue 库**，运行在浏览器中。扩展本身不包含后端服务（如 Go、Node.js、Python 等）。数据的持久化存储通过 Kubernetes CRD（自定义资源）来实现 — 创建 CRD 后，Rancher 的 Steve API 会自动提供完整的 RESTful CRUD 能力。

核心特点：
- **独立开发**：开发者可以独立于 Rancher 本身进行扩展的编写、发布和维护
- **运行时加载**：扩展可以被安装到运行中的 Rancher 系统中
- **打包为 Helm Chart**：扩展可以打包成 Helm Chart 或扩展目录镜像（ECI）进行分发

### 扩展能做什么？

| 功能 | 说明 |
|------|------|
| **顶级产品** | 在顶级侧边导航中添加新的 UI 页面 |
| **集群级产品** | 在集群级侧边导航中添加新的 UI 页面 |
| **托管提供商 UI** | 为云托管 Kubernetes 添加提供商 UI |
| **Kubernetes CRD 界面** | 为自定义资源定义（CRD）添加 UI |
| **扩展现有视图** | 向现有 Rancher Manager 视图添加面板、选项卡和操作按钮 |
| **自定义首页** | 自定义 Rancher 登录后的首页展示 |

---

## 2. 环境准备

### 系统要求

- **操作系统**：仅支持 macOS 和 Linux（Windows 目前不支持）
- **Node.js**：根据目标 Rancher 版本选择（见版本兼容性对照表），`latest` 标签需 v20
- **Yarn**：全局安装 `npm install -g yarn`
- **Rancher 实例**：一个运行中的 Rancher 系统用于测试

### Rancher 用户权限

> **重要**：必须是 Rancher 的 **admin 用户**才能测试扩展。

### 安装 Rancher

如需安装 Rancher 用于开发测试，请参考官方文档：
https://ranchermanager.docs.rancher.com/getting-started/installation-and-upgrade

---

## 3. 版本兼容性对照表

### Shell 版本与 Rancher 版本对照

| Shell 版本 | Rancher 2.7.x | Rancher 2.8.x (API V1) | Rancher 2.9.x (API V2) | Rancher 2.10.x (API V3) |
|-----------|---------------|------------------------|------------------------|-------------------------|
| Shell 0.3.8 | 支持 | 有限支持 | 不支持 | 不支持 |
| Shell 0.5.3 / 1.2.3 | 有限支持 | 支持 | 不支持 | 不支持 |
| Shell 2.0.1 | 不支持 | 不支持 | 支持 | 不支持 |
| **Shell 3.0.0** | 不支持 | 不支持 | 不支持 | **支持** |

### 扩展 API 钩子最低版本要求

| API 钩子 | 最低 Rancher 版本 |
|----------|------------------|
| Metadata（元数据） | v2.7.0 |
| Products（产品） | v2.7.0 |
| Routes（路由） | v2.7.0 |
| Actions（操作按钮） | v2.7.2 |
| Cards（卡片） | v2.7.2 |
| Panels（面板） | v2.7.2 |
| Tabs（选项卡） | v2.7.2 |
| Table Columns（表格列） | v2.7.2 |
| Table（表格钩子） | v2.14.0 |
| Components（组件） | v2.7.0 |

### Node.js 版本注意事项

- 不同 `@rancher/shell` 版本依赖不同的 Node.js 版本
- `latest` 标签（Shell 3.x）经过 v20.17.0 测试
- 所有包和开发应用必须共享相同的标签，Node.js 版本匹配至关重要

---

## 4. 快速开始

### 4.1 生成开发应用和第一个扩展

使用 `@rancher/extension` npm 包一键创建：

```bash
npm init @rancher/extension@latest my-app
cd my-app && yarn install
```

这将创建：
- 一个**开发应用**文件夹 `my-app`（包含完整的 Rancher Dashboard UI）
- 一个**扩展包** `pkg/my-app`

### 4.2 扩展创建选项

| 选项 | 说明 |
|------|------|
| `--update / -u` | 更新所有依赖以匹配声明的 `@rancher/shell` 版本 |
| `--app-name / -a <name>` | 指定与扩展不同的开发应用名称 |
| `--skeleton-only / -s` | 只创建开发应用，不创建扩展包 |
| `-l` | 自动添加 GitLab CI 配置 |
| `-w` | 省略默认的 GitHub workflow 文件 |
| `-t` | 省略扩展包中的默认模板文件夹 |

**使用示例：**

```bash
# 扩展和应用使用不同名称
npm init @rancher/extension@latest new-extension --app-name my-app

# 向已有开发应用添加另一个扩展
npm init @rancher/extension@latest another-extension

# 只创建开发应用（无扩展）
npm init @rancher/extension@latest my-app --skeleton-only
```

### 4.3 运行开发应用

```bash
yarn install
API=<Rancher 后端 URL> yarn dev
```

浏览器打开 **https://127.0.0.1:8005**，可看到完整的 Rancher Dashboard UI。

### 4.4 开发第一个扩展

一个最小扩展需要三个文件：

#### 文件 1: `pkg/<扩展名>/index.ts` — 扩展入口

```typescript
import { importTypes } from '@rancher/auto-import';
import { IPlugin } from '@shell/core/types';
import extensionRouting from './routing/extension-routing';

export default function(plugin: IPlugin): void {
  // 自动导入 model、detail、edit 等组件
  importTypes(plugin);

  // 从 package.json 提供扩展元数据
  plugin.metadata = require('./package.json');

  // 注册产品到导航栏
  plugin.addProduct(require('./product'));

  // 注册 Vue 路由
  plugin.addRoutes(extensionRouting);
}
```

#### 文件 2: `pkg/<扩展名>/product.ts` — 产品注册

```typescript
import { IPlugin } from '@shell/core/types';

export function init($extension: IPlugin, store: any) {
  const YOUR_PRODUCT_NAME = 'myProductName';
  const BLANK_CLUSTER = '_';

  const { product } = $extension.DSL(store, YOUR_PRODUCT_NAME);

  product({
    icon: 'gear',
    inStore: 'management',  // 'management' = 顶级产品, 'cluster' = 集群级产品
    weight: 100,
    to: {
      name: `${YOUR_PRODUCT_NAME}-c-cluster`,
      path: `/${YOUR_PRODUCT_NAME}/c/:cluster/dashboard`,
      params: {
        product: YOUR_PRODUCT_NAME,
        cluster: BLANK_CLUSTER,
        pkg: YOUR_PRODUCT_NAME,
      },
    },
  });
}
```

#### 文件 3: `pkg/<扩展名>/routing/extension-routing.ts` — 路由定义

```typescript
import Dashboard from '../pages/index.vue';

const BLANK_CLUSTER = '_';
const YOUR_PRODUCT_NAME = 'myProductName';

const routes = [
  {
    name: `${YOUR_PRODUCT_NAME}-c-cluster`,
    path: `/${YOUR_PRODUCT_NAME}/c/:cluster`,
    component: Dashboard,
    meta: {
      product: YOUR_PRODUCT_NAME,
      cluster: BLANK_CLUSTER,
      pkg: YOUR_PRODUCT_NAME,
    },
  },
];

export default routes;
```

### 4.5 构建扩展

```bash
yarn build-pkg my-app
```

构建产物输出到 `dist-pkg` 文件夹，作为 Vue 库构建。

### 4.6 开发者加载（Developer Load）

这是快速测试扩展的方式：

**步骤 1**：启用开发者功能
- 点击用户头像 → **Preferences** → **Advanced Features**
- 勾选 **"Enable Extension developer features"**

**步骤 2**：启动本地服务
```bash
yarn serve-pkgs
```
服务运行在端口 **4500**，输出示例：
```
"my-app-0.1.0 available at: http://127.0.0.1:4500/my-app-0.1.0/my-app-0.1.0.umd.min.js"
```

**步骤 3**：在 Rancher UI 中加载
- 打开侧边菜单 → **Extensions**
- 点击三点菜单 → **Developer load**
- 输入扩展 URL：`https://127.0.0.1:8005/pkg/my-app-0.1.0/my-app-0.1.0.umd.min.js`
- 点击 **Load**

**注意**：开发者加载的扩展在页面刷新后会丢失，除非勾选 **"Persist extension by creating custom resource"**。

### 4.7 在开发模式中排除扩展

编辑根目录的 `vue.config.js`：

```javascript
const config = require('@rancher/shell/vue.config');
module.exports = config(__dirname, {
  excludes: ['my-app'],  // 排除此扩展
});
```

重启开发服务器后，被排除的扩展不会自动加载。

---

## 5. 项目目录结构

扩展遵循与 Rancher Dashboard 相同的目录结构约定。以下目录均为**可选的**：

| 目录 | 用途 |
|------|------|
| `chart/` | Helm 安装流程的自定义组件（需配合 `catalog.cattle.io/ui-component` 注解） |
| `cloud-credential/` | 云凭证创建界面组件 |
| `content/` | 自定义内容 |
| `detail/` | 自定义资源**详情**视图（文件以资源类型命名） |
| `dialog/` | 通过 `promptModal` 系统打开的自定义模态框组件 |
| `edit/` | 自定义资源**编辑/创建**视图（文件以资源类型命名） |
| `formatters/` | 表格数据格式化组件 |
| `list/` | 自定义资源**列表**视图（文件以资源类型命名） |
| `l10n/` | 翻译/国际化字符串（YAML 文件） |
| `machine-config/` | RKE2/K3s 配置页面的提供商 UI |
| `models/` | 扩展的资源模型类（继承 SteveModel） |
| `promptRemove/` | 自定义资源删除确认弹窗（文件以资源类型命名） |
| `windowComponents/` | 窗口级组件 |

### 自动导入机制（`importTypes`）

`importTypes(plugin)` 自动扫描以上目录并注册其内容：
- `models/my-resource.ts` → 注册为类型 `my-resource` 的模型
- `list/my-resource.vue` → 自动用于类型 `my-resource` 的列表视图
- `detail/my-resource.vue` → 自动用于类型 `my-resource` 的详情视图
- `edit/my-resource.vue` → 自动用于类型 `my-resource` 的编辑/创建视图
- `l10n/en-us.yaml` → 注册为英文翻译

### Models 目录详解

模型文件继承自 `SteveModel`，用于扩展 Kubernetes 资源的功能：

```javascript
import SteveModel from '@shell/plugins/steve/steve-class';

export default class MyResource extends SteveModel {
  // 覆盖属性
  get _availableActions() {
    // 自定义可用操作
  }

  get canDelete() {
    // 自定义删除权限判断
  }

  get detailLocation() {
    // 自定义详情页路由
  }
}
```

**常用可覆盖属性：**

| 属性 | 说明 |
|------|------|
| `availableActions` | 烤肉菜单中的操作项（建议覆盖 `_availableActions` 来修改默认值） |
| `canDelete` | 当前用户是否可以删除该资源 |
| `canUpdate` | 当前用户是否可以更新该资源 |
| `detailLocation` | 单个资源实例的详情视图路由 |
| `nameDisplay` | 资源的显示名称 |
| `state` | 资源状态 |
| `stateDisplay` | 状态的可读文本 |
| `stateColor` | 状态的 CSS 颜色类 |

**模型命名覆盖**：不同产品可能使用同名 Kubernetes 资源但需要不同的模型。扩展的 `models/` 目录中的文件**会覆盖整个应用**中 `shell/models` 目录的同名文件。要限定模型的作用范围，可将文件放在以 vuex 模块 `namespace` 命名的子文件夹内。

### Detail/Edit/List 视图注册

对于 Kubernetes 资源类型（包括 CRD），有两种方式注册自定义视图：

**方式一：自动导入（推荐）**

在对应目录中创建以资源类型命名的文件即可自动关联：

```
detail/your-custom-crd-name.vue  → 自定义详情视图
edit/your-custom-crd-name.vue    → 自定义编辑/创建视图
list/your-custom-crd-name.vue    → 自定义列表视图
```

前提是在 `index.ts` 中调用了 `importTypes(plugin)`。

**方式二：手动注册**

```javascript
plugin.register('list',   '资源类型ID', ListComponent);
plugin.register('detail', '资源类型ID', DetailComponent);
plugin.register('edit',   '资源类型ID', EditComponent);
```

> `edit` 视图同时用于**创建**和**编辑**资源，组件会收到 `mode` 参数（`create` / `edit` / `view`）以区分模式。

### 关于 CRD 与数据存储

根据官方文档，为 Kubernetes CRD 添加 UI 是 Rancher 扩展的核心用例之一（*"Add new UI for Kubernetes CRDs"*）。创建 CRD 后，Rancher 会通过 Steve API 自动提供 RESTful CRUD 能力，扩展前端可以通过 `$store` 直接操作数据。对于没有自定义 UI 的 CRD，Rancher 会提供标准的列表视图和 YAML 编辑功能。

### Store 数据流与存储位置

#### 三个内置 Store

Rancher 扩展框架内置三个 Vuex Store 模块，每个对应不同的 API 后端：

| Store 命名空间 | API 路径 | 后端 | 说明 |
|-------------|---------|------|------|
| `management` | `/v1` | **Steve API** | 管理平面的资源，包括 CRD |
| `cluster` | `/k8s/clusters/<id>/v1` | **Steve API** | 集群范围内的 K8s 资源 |
| `rancher` | `/v3` | **Norman API**（旧版） | 旧版 Rancher API，逐步弃用中 |

#### 数据存储位置

```
用户浏览器 (Vuex Store 缓存)
    ↓ HTTP 请求
Rancher Server (Steve API — 聚合层)
    ↓ Kubernetes API
Kubernetes etcd (最终持久化存储)
```

**关键要点**：

1. **数据最终存储在 Kubernetes etcd 中** — Rancher 没有独立的数据库。所有资源（包括 CRD）都通过 Kubernetes API 持久化到 etcd。

2. **Steve API 是中间层** — 它不是独立的数据存储，而是对 Kubernetes API 的聚合和增强，添加了 Rancher 特有的元数据（关系映射、状态转换、字段重命名等）。

3. **Vuex Store 是浏览器内存缓存** — `$store.state.management.types[type]` 中的数据只是 etcd 数据的浏览器端副本，页面刷新后会重新从 API 拉取。

#### CRUD 操作对应的 HTTP 请求

以 `management` store 为例（类型假设为 `qemu.rancher.io.virtualmachine`）：

| Store 操作 | 实际 HTTP 请求 |
|-----------|--------------|
| `dispatch('management/findAll', { type })` | `GET /v1/qemu.rancher.io.virtualmachine` |
| `dispatch('management/find', { type, id })` | `GET /v1/qemu.rancher.io.virtualmachine/{id}` |
| `newResource.save()`（新建） | `POST /v1/qemu.rancher.io.virtualmachine` |
| `existingResource.save()`（更新） | `PUT /v1/qemu.rancher.io.virtualmachine/{id}` |
| `resource.remove()`（删除） | `DELETE /v1/qemu.rancher.io.virtualmachine/{id}` |

对于 `cluster` store，路径前缀变为 `/k8s/clusters/<clusterId>/v1/`。

#### WebSocket 实时更新

Steve API 通过 WebSocket 提供实时资源变更推送（路径 `ws://.../v1/subscribe`）。当调用 `findAll` 后，store 自动建立 WebSocket 连接，监听该资源类型的 `resource.change` 和 `resource.remove` 事件，Vuex 中的数据会自动保持同步。

#### 在组件中使用 Store

```javascript
// 读取所有资源（从浏览器缓存）
this.$store.getters['management/all']('qemu.rancher.io.virtualmachine');

// 按 ID 读取单个资源
this.$store.getters['management/byId']('qemu.rancher.io.virtualmachine', 'my-vm');

// 请求加载资源（触发 HTTP 请求 + WebSocket 监听）
await this.$store.dispatch('management/findAll', {
  type: 'qemu.rancher.io.virtualmachine',
});

// 通过 model 实例操作
const vm = this.$store.getters['management/byId'](
  'qemu.rancher.io.virtualmachine', 'my-vm'
);
vm.spec.vcpus = 8;
await vm.save();    // PUT /v1/qemu.rancher.io.virtualmachine/my-vm

await vm.remove();  // DELETE /v1/qemu.rancher.io.virtualmachine/my-vm
```

---

## 6. 配置文件详解

### package.json 中的 `rancher` 配置

每个扩展包的 `package.json` 可以包含 `rancher` 对象来声明兼容性和显示配置：

```json
{
  "name": "my-package",
  "description": "my-package 插件描述",
  "version": "0.1.0",
  "rancher": {
    "annotations": {
      "catalog.cattle.io/kube-version": ">= v1.26.0-0 < v1.29.0-0",
      "catalog.cattle.io/rancher-version": ">= 2.7.7-0 < 2.9.0-0",
      "catalog.cattle.io/ui-extensions-version": ">= 1.1.0",
      "catalog.cattle.io/display-name": "我的超级扩展"
    },
    "noAuth": false
  }
}
```

### 注解说明

| 注解 | 类型 | 说明 |
|------|------|------|
| `catalog.cattle.io/kube-version` | 语义版本范围 | 声明兼容的 Kubernetes 版本 |
| `catalog.cattle.io/rancher-version` | 语义版本范围 | 声明兼容的 Rancher Manager 版本 |
| `catalog.cattle.io/ui-extensions-version` | 语义版本范围 | 声明兼容的扩展 API 版本 |
| `catalog.cattle.io/display-name` | 字符串 | 扩展卡片上显示的展示名称 |

### `noAuth` 属性

| 属性 | 类型 | 说明 |
|------|------|------|
| `noAuth` | Boolean | 设为 `true` 时，扩展在用户登出状态下也会加载（Rancher 2.9+ 支持） |

### README.md 支持

如果在扩展根目录放置 `README.md` 文件，其内容将被用于填充扩展详情的描述部分。

---

## 7. Extensions API 详解

Rancher 提供了一组**扩展钩子（Extension Hooks）**，开发者可以利用这些钩子增强 Rancher UI。以下是完整的 API 参考。

### 7.1 元数据（Metadata）

扩必须提供元数据以便 Rancher UI 展示扩展信息。

```typescript
import { importTypes } from '@rancher/auto-import';
import { IPlugin } from '@shell/core/types';

export default function(plugin: IPlugin): void {
  importTypes(plugin);
  // 从 package.json 提供扩展元数据
  plugin.metadata = require('./package.json');
}
```

### 7.2 产品注册（Product）

产品代表 Rancher 中的一个顶级视图，通常在侧边导航菜单中添加一个条目。

#### 注册产品

在 `index.ts` 中使用 `addProduct` 方法：

```typescript
plugin.addProduct(require('./product'));
```

一个扩展可以注册**多个产品**。

#### 产品定义

```typescript
import { IPlugin } from '@shell/core/types';

export function init($extension: IPlugin, store: any) {
  const YOUR_PRODUCT_NAME = 'myProductName';
  const { product } = $extension.DSL(store, YOUR_PRODUCT_NAME);

  product({
    icon: 'gear',
    inStore: 'management',   // 'management' = 顶级, 'cluster' = 集群级
    weight: 100,             // 排序权重，数字越大越靠前
    to: {                    // 路由配置
      name: `${YOUR_PRODUCT_NAME}-c-cluster-page`,
      params: { product: YOUR_PRODUCT_NAME }
    }
  });
}
```

#### product() 参数

| 参数 | 类型 | 说明 |
|------|------|------|
| `icon` | String | 图标名称（基于 Rancher 图标集） |
| `svg` | Module | SVG 图标替代方案（使用 require 加载） |
| `inStore` | String | `"management"` 用于顶级产品，`"cluster"` 用于集群级产品 |
| `weight` | Int | 菜单排序，数字越大越靠前 |
| `to` | Object | Vue Router 路由配置 |

#### DSL 完整 API

`plugin.DSL(store, productName)` 返回的对象包含以下方法：

| 方法 | 说明 |
|------|------|
| `product(options)` | 向导航栏注册新产品 |
| `basicType(types[], group?)` | 注册在导航栏基本区域显示的资源类型 |
| `configureType(type, options)` | 设置资源类型的显示选项（可创建/编辑/删除等） |
| `headers(type, headers[])` | 设置资源类型的表格列 |
| `virtualType(options)` | 创建虚拟导航条目（指向自定义页面） |
| `mapGroup(groupName, label)` | 将分组名称映射到显示标签 |
| `weightGroup(name, weight, basic)` | 设置分组的排序权重 |
| `weightType(name, weight, basic)` | 设置类型的排序权重 |

### 7.3 路由（Routes）

路由必须通过 `addRoutes` 方法显式定义和添加。

```typescript
import extensionRouting from './routing/extension-routing';
plugin.addRoutes(extensionRouting);
```

**重要规则：**
- `product.ts` 中定义的所有路由都必须在扩展的路由定义中出现
- 路由使用 Vue Router 模式
- 扩展路由可以**覆盖**现有的 Dashboard 路由
- 进入扩展时加载扩展路由，离开扩展时卸载并恢复原始路由

详细的顶级产品与集群级产品路由模式请参见 [路由与导航](#9-路由与导航) 章节。

### 7.4 操作按钮（Actions）

操作按钮通常以按钮或图标形式呈现，用于执行特定功能。通过 `addAction` 注册。

**可用版本**：Rancher v2.7.2+

**方法签名**：
```typescript
plugin.addAction(where: String, when: LocationConfig, options: Object);
```

#### `where` 参数（操作位置）

| 值 | 说明 |
|----|------|
| `ActionLocation.HEADER` | 页面 Header 区域的操作按钮 |
| `ActionLocation.TABLE` | 列表视图中表格行的操作按钮 |

#### Header 操作按钮示例

```javascript
plugin.addAction(
  ActionLocation.HEADER,
  {},  // 空 LocationConfig 表示所有位置
  {
    tooltipKey: 'plugin-examples.header-action-one',
    tooltip:    '测试操作1',
    shortcut:   'm',        // 快捷键：Ctrl+M / Meta+M
    icon:       'icon-pipeline',
    invoke(opts, resources) {
      console.log('操作已执行', this, opts, resources);
    }
  }
);
```

#### Header 操作按钮选项

| 参数 | 类型 | 说明 |
|------|------|------|
| `tooltip` | String | 按钮的提示文本 |
| `tooltipKey` | String | 支持翻译的提示文本（优先级高于 `tooltip`） |
| `shortcut` | String | 快捷键绑定（如 `"m"` → Ctrl+M / Meta+M） |
| `icon` | String | 图标名称 |
| `svg` | Function | SVG 图标（通过 require 加载） |
| `enabled` | Function | 返回布尔值，控制是否启用 |
| `invoke` | Function | 点击按钮时的回调函数 |

#### 表格操作按钮示例

```javascript
// 分割线
plugin.addAction(
  ActionLocation.TABLE,
  { resource: ['catalog.cattle.io.clusterrepo'] },
  { divider: true }
);

// 非批量操作
plugin.addAction(
  ActionLocation.TABLE,
  { resource: ['catalog.cattle.io.clusterrepo'] },
  {
    label:    '自定义操作',
    labelKey: 'plugin-examples.table-action',
    icon:     'icon-pipeline',
    enabled(ctx) { return true; },
    invoke(opts, values) {
      console.log('表格操作已执行', this, opts, values);
    }
  }
);

// 批量操作
plugin.addAction(
  ActionLocation.TABLE,
  { resource: ['catalog.cattle.io.clusterrepo'] },
  {
    label:    '批量操作',
    labelKey: 'plugin-examples.table-action-two',
    svg:      require('./icons/my-icon.svg'),
    multiple: true,  // 支持多选
    enabled(ctx) { return true; },
    invoke(opts, values) { /* ... */ }
  }
);
```

#### 表格操作按钮选项

| 参数 | 类型 | 说明 |
|------|------|------|
| `label` | String | 操作标签文本 |
| `labelKey` | String | 支持翻译的标签（优先级高于 `label`） |
| `icon` | String | 图标名称 |
| `svg` | Function | SVG 图标 |
| `divider` | Boolean | 显示分割线 |
| `multiple` | Boolean | 是否为批量操作（可作用于多个列表项） |
| `enabled` | Function | 返回布尔值，控制是否启用 |
| `invoke` | Function | 点击时的回调函数 |

### 7.5 卡片（Cards）

卡片以带边框的框体呈现信息。通过 `addCard` 注册。

**可用版本**：Rancher v2.7.2+

```javascript
plugin.addCard(where: String, when: LocationConfig, options: Object);
```

#### `where` 参数

| 值 | 说明 |
|----|------|
| `CardLocation.CLUSTER_DASHBOARD_CARD` | 集群仪表盘页面上的卡片 |

#### 使用示例

```javascript
plugin.addCard(
  CardLocation.CLUSTER_DASHBOARD_CARD,
  { cluster: ['local'] },
  {
    label:     '自定义卡片',
    labelKey:  'generic.comingSoon',
    component: () => import('./MyCardComponent.vue')
  }
);
```

#### 选项参数

| 参数 | 类型 | 说明 |
|------|------|------|
| `label` | String | 卡片标题 |
| `labelKey` | String | 支持翻译的标题（优先级高于 `label`） |
| `component` | Function | 渲染为卡片内容的 Vue 组件 |

### 7.6 面板（Panels）

面板是 Rancher UI 中的预定义区域，可以展示自定义 UI 组件。通过 `addPanel` 注册。

**可用版本**：Rancher v2.7.2+

```javascript
plugin.addPanel(where: String, when: LocationConfig, options: Object);
```

#### `where` 参数（面板位置）

| 值 | 可用版本 | 说明 |
|----|---------|------|
| `PanelLocation.DETAILS_MASTHEAD` | v2.7.2 | 资源详情页的 Masthead 区域 |
| `PanelLocation.DETAIL_TOP` | v2.7.2 | 资源详情页的顶部区域 |
| `PanelLocation.RESOURCE_LIST` | v2.7.2 | 资源列表页表格上方区域 |
| `PanelLocation.ABOUT_TOP` | v2.13.0 | Rancher Dashboard 的 About 页面 |

#### 使用示例

```javascript
// Masthead 面板
plugin.addPanel(
  PanelLocation.DETAILS_MASTHEAD,
  { resource: ['catalog.cattle.io.clusterrepo'] },
  { component: () => import('./MastheadComponent.vue') }
);

// 详情顶部面板
plugin.addPanel(
  PanelLocation.DETAIL_TOP,
  { resource: ['catalog.cattle.io.clusterrepo'] },
  { component: () => import('./DetailTopComponent.vue') }
);

// 列表页面板
plugin.addPanel(
  PanelLocation.RESOURCE_LIST,
  { resource: ['catalog.cattle.io.app'] },
  { component: () => import('./BannerComponent.vue') }
);

// About 页面面板
plugin.addPanel(
  PanelLocation.ABOUT_TOP,
  {},
  { component: () => import('./AboutComponent.vue') }
);
```

### 7.7 选项卡（Tabs）

选项卡在现有的 Rancher UI 选项卡区域中添加自定义内容。通过 `addTab` 注册。

**可用版本**：Rancher v2.7.2+

```javascript
plugin.addTab(where: String, when: LocationConfig, options: Object);
```

#### `where` 参数（选项卡位置）

| 值 | 可用版本 | 说明 |
|----|---------|------|
| `TabLocation.RESOURCE_SHOW_CONFIGURATION` | v2.12.6+ | 资源配置展示页面 |
| `TabLocation.RESOURCE_CREATE_PAGE` | v2.12.6+ | 资源创建页面 |
| `TabLocation.RESOURCE_EDIT_PAGE` | v2.12.6+ | 资源编辑页面 |
| `TabLocation.RESOURCE_DETAIL_PAGE` | v2.12.6+ | 资源详情页面 |
| `TabLocation.CLUSTER_CREATE_RKE2` | v2.13.0 | 集群配置中的集群配置区域 |
| `TabLocation.OTHER` | v2.12.6+ | 其他选项卡位置（可由 LocationConfig 进一步指定） |
| `TabLocation.RESOURCE_DETAIL` | v2.7.2 | **已弃用（v2.14.0+）**，请使用 `OTHER` |

#### 使用示例

```javascript
plugin.addTab(
  TabLocation.RESOURCE_DETAIL_PAGE,
  { resource: ['pod'] },
  {
    name:       'custom-tab',
    labelKey:   'plugin-examples.tab-label',
    label:      '自定义选项卡',
    weight:     -5,
    showHeader: true,
    tooltip:    '这是一个提示消息',
    component:  () => import('./MyTabComponent.vue')
  }
);
```

#### 集群创建中的选项卡

```javascript
plugin.addTab(
  TabLocation.CLUSTER_CREATE_RKE2,
  {
    resource:   ['provisioning.cattle.io.cluster'],
    queryParam: { type: 'digitalocean', rkeType: 'rke2' }
  },
  {
    name:       'custom-config',
    label:      '自定义配置',
    weight:     -5,
    showHeader: true,
    component:  () => import('./MyClusterConfigComponent.vue')
  }
);
```

#### 选项参数

| 参数 | 类型 | 说明 |
|------|------|------|
| `name` | String | URL 查询参数名称 |
| `label` | String | 选项卡标签文本 |
| `labelKey` | String | 支持翻译的标签（优先级高于 `label`） |
| `weight` | Int | 在选项卡中的排序 |
| `showHeader` | Boolean | 是否显示选项卡头部 |
| `tooltip` | String | 提示消息 |
| `component` | Function | 选项卡内容的 Vue 组件 |

### 7.8 表格列（Table Columns）

通过 `addTableColumn` 向 `ResourceTable` 表格中注入新列。

**可用版本**：Rancher v2.7.2+

```javascript
plugin.addTableColumn(
  where: String,
  when: LocationConfig,
  column: TableColumn,
  paginationColumn?: PaginationTableColumn  // v2.13.0+ 支持
);
```

#### `where` 参数

| 值 | 说明 |
|----|------|
| `TableColumnLocation.RESOURCE` | 资源列表视图页面 |

#### 列配置选项

| 参数 | 类型 | 版本 | 说明 |
|------|------|------|------|
| `name` | String | v2.7.2 | 列标签 |
| `weight` | Int | **v2.14.0+** | 列排序位置（0 = 第一列） |
| `labelKey` | String | v2.7.2 | 支持翻译的标签 |
| `value` | String | v2.7.2 | 从对象中提取值的属性路径 |
| `getValue` | Function | v2.7.2 | 基于函数的值提取（优先级高于 `value`） |
| `width` | Int | v2.7.2 | 列宽度（像素） |
| `sort` | boolean/string/Array | v2.7.2 | 排序绑定的属性 |
| `search` | boolean/string/Array | v2.7.2 | 搜索绑定的属性 |
| `formatter` | String | v2.7.2 | 扩展 `formatters/` 文件夹中的格式化组件名 |
| `formatterOpts` | any | v2.7.2 | 传递给格式化组件的附加参数 |

#### 使用示例

```javascript
plugin.addTableColumn(
  TableColumnLocation.RESOURCE,
  { resource: ['configmap'] },
  {
    name:     '自定义列',
    labelKey: 'generic.comingSoon',
    weight:   2,
    getValue: (row) => {
      return `${row.id}-DEMO-COL-STRING`;
    },
    width: 100,
    sort: ['stateSort', 'nameSort'],
    search: ['stateSort', 'nameSort'],
  }
);
```

**注意**：
- 默认新列添加在 `Age` 列之前
- v2.14.0+ 支持通过 `weight` 精确控制位置
- v2.13.0+ 支持 `paginationColumn` 参数用于服务端分页场景

### 7.9 表格钩子（Table Hook）

通过 `addTableHook` 向 `ResourceTable` 表格附加钩子，响应翻页、排序、筛选等表格事件。

**可用版本**：Rancher v2.14.0+

```javascript
plugin.addTableHook(where: String, when: LocationConfig, action: TableAction);
```

#### `where` 参数

| 值 | 说明 |
|----|------|
| `TableLocation.RESOURCE` | 资源列表视图页面 |

#### 使用示例

```javascript
plugin.addTableHook(
  TableLocation.RESOURCE,
  { resource: ['pod'] },
  {
    tableHook: (arg) => {
      console.error('表格钩子触发', arg);
    }
  }
);
```

### 7.10 组件注册（Components）

通过 `register` 方法注册自定义组件：

```javascript
plugin.register(type: String, id: String, component: Function);
```

#### 标准组件类型

| 类型 | 说明 |
|------|------|
| `detail` | 指定资源类型的详情视图 |
| `edit` | 指定资源类型的编辑/创建/查看工作流 |
| `list` | 指定资源类型的列表渲染 |
| `cloud-credential` | 云提供商凭证创建 UI |
| `machine-config` | RKE2/K3s 配置页面的机器配置 UI |

### 7.11 资源视图（Resource Views）

扩展可以注册自定义 Vue 组件来覆盖特定 Kubernetes 资源类型的 UI 显示。对于没有自定义 UI 的 CRD，Rancher 会提供标准的列表视图和 YAML 编辑/查看功能。

#### 三种视图类型

**列表视图：**
```javascript
plugin.register('list', '资源类型ID', VueComponent);
```

**详情视图：**
```javascript
plugin.register('detail', '资源类型ID', VueComponent);
```

**编辑/配置视图：**
```javascript
plugin.register('edit', '资源类型ID', VueComponent);
```

> `edit` 视图同时用于**创建**和**编辑**资源，以及查看资源配置。组件会收到 `mode` 参数，指示当前是 `edit`、`create` 还是 `view` 模式。

### 7.12 Auto-Import 文件夹（自动导入）

使用 `importTypes(plugin)` 可以启用自动导入功能，基于文件夹名称自动生成组件注册代码，无需手动调用 `plugin.register()`。

**在入口文件中启用：**
```typescript
import { importTypes } from '@rancher/auto-import';
import { IPlugin } from '@shell/core/types';

export default function(plugin: IPlugin): void {
  importTypes(plugin); // 启用自动导入
}
```

**文件夹到组件的映射**：文件夹名对应 `register` 方法的 `type` 参数，文件名（去掉 `.vue` 扩展名）作为组件的 `id`。例如创建 `list/namespace.vue` 等同于手动调用：

```javascript
plugin.register('list', 'namespace', NamespaceList);
```

**自动扫描的文件夹**：`list/`、`detail/`、`edit/`、`models/`、`chart/`、`cloud-credential/`、`dialog/`、`formatters/`、`l10n/`、`machine-config/`、`promptRemove/` 等。

---

## 8. LocationConfig 详解

`LocationConfig` 对象定义了 UI 增强方法**何时**生效，基于 Rancher Dashboard 路由系统。

### URL 路由结构

**命名空间资源：**
```
<Rancher实例URL>/dashboard/c/<集群ID>/<产品ID>/<资源ID>/<命名空间ID>/<ID>
```

**非命名空间资源：**
```
<Rancher实例URL>/dashboard/c/<集群ID>/<产品ID>/<资源ID>/<ID>
```

**扩展作为产品：**
```
<Rancher实例URL>/dashboard/<产品ID>/c/<集群ID>/<资源ID>/<ID>
```

### LocationConfig 可用参数

| 参数 | Rancher 版本 | 类型 | 说明 |
|------|-------------|------|------|
| `product` | v2.7.2 | Array | 产品标识符数组，如 `['fleet']`、`['manager']`、`['explorer']` |
| `resource` | v2.7.2+ | Array | Kubernetes 资源标识符数组，如 `['apps.deployment']`。v2.8.0+ 支持通配符 `['*']` |
| `namespace` | v2.7.2 | Array | 命名空间标识符数组，如 `['kube-system']` |
| `path` | v2.7.7 | Array | 匹配 URL 路径的对象数组，每个对象可含 `urlPath`、`exact`、`endsWith` |
| `cluster` | v2.7.2 | Array | 集群标识符数组，如 `['local']` |
| `id` | v2.7.2 | Array | 特定资源的 ID 数组 |
| `mode` | v2.7.2+ | Array | 视图模式数组：`edit`、`config`、`detail`、`list`（v2.7.2），`create`（v2.7.7） |
| `context` | v2.7.2 | Object | 键值对，匹配特定上下文，如 `{ provider: "digitalocean" }` |
| `queryParam` | v2.7.2 | Object | 匹配 URL 查询参数的键值对 |
| `hash` | v2.8.0 | Array | URL hash 标识符数组，常用于选项卡，如 `['node-pools']`、`['conditions']` |

### LocationConfig 示例

```javascript
// 空对象：应用到所有可能的位置
{}

// 仅首页
{ product: ['home'] }

// 特定资源和 ID
{ resource: ['pod'], id: ['pod-nxr5vm'] }

// 特定集群 + 资源 + 模式
{
  cluster:  ['local'],
  resource: ['catalog.cattle.io.clusterrepo'],
  mode:     ['edit']
}

// 特定集群的特定命名空间
{
  cluster:   ['local'],
  namespace: ['kube-system'],
  resource:  ['pod']
}

// 匹配路径（v2.7.7+）
{
  path: [{ urlPath: '/c/local/explorer', exact: false }]
}
```

---

## 9. 路由与导航

### 9.1 核心概念

#### 顶级产品 vs 集群级产品

| 概念 | `inStore` 值 | 路由模式 | 说明 |
|------|-------------|---------|------|
| **顶级产品** | `'management'` | `product-c-cluster-resource` | 与 Rancher 集群交互，可跨集群操作 |
| **集群级产品** | `'cluster'` | `c-cluster-product-resource` | 仅与单个下游集群交互 |

### 9.2 顶级产品路由

#### product.ts 配置

```typescript
// BLANK_CLUSTER = '_' 表示忽略集群上下文
product({
  icon: 'gear',
  inStore: 'management',
  weight: 100,
  to: {
    name: `${PRODUCT_NAME}-c-cluster-dashboard`,
    params: { product: PRODUCT_NAME, cluster: BLANK_CLUSTER }
  }
});
```

#### 路由定义

```typescript
import MyCustomPage from '../pages/myCustomPage.vue';
import ListResource from '@shell/pages/c/_cluster/_product/_resource/index.vue';
import CreateResource from '@shell/pages/c/_cluster/_product/_resource/create.vue';
import ViewResource from '@shell/pages/c/_cluster/_product/_resource/_id.vue';
import ViewNamespacedResource from '@shell/pages/c/_cluster/_product/_resource/_namespace/_id.vue';

const BLANK_CLUSTER = '_';
const PRODUCT_NAME = 'myProductName';

const routes = [
  // 自定义页面
  {
    name: `${PRODUCT_NAME}-c-cluster-page1`,
    path: `/${PRODUCT_NAME}/c/:cluster/page1`,
    component: MyCustomPage,
    meta: { product: PRODUCT_NAME, cluster: BLANK_CLUSTER }
  },
  // 资源列表
  {
    name: `${PRODUCT_NAME}-c-cluster-resource`,
    path: `/${PRODUCT_NAME}/c/:cluster/:resource`,
    component: ListResource,
    meta: { product: PRODUCT_NAME, cluster: BLANK_CLUSTER }
  },
  // 资源创建
  {
    name: `${PRODUCT_NAME}-c-cluster-resource-create`,
    path: `/${PRODUCT_NAME}/c/:cluster/:resource/create`,
    component: CreateResource,
    meta: { product: PRODUCT_NAME, cluster: BLANK_CLUSTER }
  },
  // 资源详情
  {
    name: `${PRODUCT_NAME}-c-cluster-resource-id`,
    path: `/${PRODUCT_NAME}/c/:cluster/:resource/:id`,
    component: ViewResource,
    meta: { product: PRODUCT_NAME, cluster: BLANK_CLUSTER }
  },
  // 命名空间资源详情
  {
    name: `${PRODUCT_NAME}-c-cluster-resource-namespace-id`,
    path: `/${PRODUCT_NAME}/c/:cluster/:resource/:namespace/:id`,
    component: ViewNamespacedResource,
    meta: { product: PRODUCT_NAME, cluster: BLANK_CLUSTER }
  }
];
```

### 9.3 集群级产品路由

#### product.ts 配置

```typescript
product({
  icon: 'gear',
  inStore: 'cluster',   // 集群级产品
  weight: 100,
  to: {
    name: `c-cluster-${PRODUCT_NAME}-dashboard`,
    params: { product: PRODUCT_NAME }
    // 注意：不定义 cluster 参数，由浏览上下文提供
  }
});
```

#### 路由定义

```typescript
const PRODUCT_NAME = 'myProductName';

const routes = [
  {
    name: `c-cluster-${PRODUCT_NAME}-page1`,
    path: `/c/:cluster/${PRODUCT_NAME}/page1`,
    component: MyCustomPage,
    meta: { product: PRODUCT_NAME }  // 注意：没有 cluster
  },
  {
    name: `c-cluster-${PRODUCT_NAME}-resource`,
    path: `/c/:cluster/${PRODUCT_NAME}/:resource`,
    component: ListResource,
    meta: { product: PRODUCT_NAME }
  },
  // ... 其他资源路由
];
```

### 9.4 路由对照表

| 方面 | 顶级产品 | 集群级产品 |
|------|---------|-----------|
| 路由模式 | `product-c-cluster-resource` | `c-cluster-product-resource` |
| BLANK_CLUSTER | 需要（`'_'`） | 不使用 |
| meta 中的 cluster | 需要 | 不需要 |
| 路径 | `/<product>/c/:cluster/...` | `/c/:cluster/<product>/...` |
| 路由名 cluster 位置 | 产品名之后 | 产品名之前 |

### 9.5 使用虚拟类型创建导航

对于不基于 CRD 的自定义页面，使用 `virtualType`：

```typescript
const { virtualType, basicType } = $extension.DSL(store, PRODUCT_NAME);

virtualType({
  label:      '我的页面',
  group:      '自定义分组',
  namespaced: false,
  name:       'my-custom-page',
  weight:     10,
  route:      {
    name:   `${PRODUCT_NAME}-c-cluster-my-page`,
    params: { product: PRODUCT_NAME, cluster: BLANK_CLUSTER }
  }
});

basicType(['my-custom-page']);
```

### 9.6 重要提醒

- **所有**在 `product.ts` 中定义的路由都必须在 `addRoutes` 中出现
- `meta` 参数是**必需的**，否则路由无法正常工作
- 路由基于 Vue Router v3
- 扩展路由可以覆盖现有 Dashboard 路由
- `BLANK_CLUSTER = '_'` 表示不关心集群上下文

---

## 10. Shell API

Shell API 是一个函数式 API，帮助扩展开发者与 Rancher UI 中的 UI 元素交互。**从 Rancher 2.14 开始可用**。

### Options API 使用

```typescript
import { NotificationLevel } from '@shell/types/notifications';

this.$shell.notification.send(
  NotificationLevel.Success,
  '通知标题',
  '你好！成功！',
  {}
);
```

### Composition API 使用

```typescript
import { useShell } from '@shell/apis';
import { NotificationLevel } from '@shell/types/notifications';

const shellApi = useShell();

const sendNotification = () => {
  shellApi.notification.send(
    NotificationLevel.Success,
    '通知标题',
    '你好！成功！',
    {}
  );
};
```

### 可用 API

| API | 说明 |
|-----|------|
| **Slide-In API** | 与滑入面板交互 |
| **Modal API** | 与模态框交互 |
| **Notification API** | 与 Rancher UI 通知中心交互 |
| **System API** | 获取系统相关信息 |

---

## 11. 集群配置扩展

集群配置扩展允许自定义集群的创建、导入和编辑流程。

### 11.1 自定义集群供应器（Provisioner）

注册一个新的供应器类，实现 `IClusterProvisioner` 接口：

```javascript
plugin.register('provisioner', 'my-provisioner', ExampleProvisioner);
```

供应器类提供：
1. **提供者选择卡片**：在创建集群时显示可选卡片
2. **自定义机器配置**：处理非标准 node driver 路径的配置
3. **保存流程钩子**：扩展/覆盖集群保存流程
4. **自定义标签**：通过 `ui.rancher/provider` 注解设置提供商标签
5. **自定义详情页选项卡**

### 11.2 HTTP 代理

Rancher 内置了对第三方域名的 HTTP 请求代理，避免 CORS 问题：

```
# 基本代理（默认 TLS 443 端口）
/meta/proxy/example.com/api/v1/data

# 指定端口
/meta/proxy/example.com:8080/api/v1/data

# HTTP（非 TLS）
/meta/proxy/http:/example.com:8080/api/v1/data
```

**认证相关请求头：**

| 请求头 | 说明 |
|--------|------|
| `X-Api-Cookie-Header` | 将其值作为 `Cookie` 头发送 |
| `X-API-Auth-Header` | 将其值作为 `Authorization` 头发送 |
| `X-Api-CattleAuth-Header` | 基于云凭证的认证 |

**云凭证认证示例**：
```
X-Api-CattleAuth-Header: Basic credId=someCredentialId usernameField=user passwordField=pass
```

### 11.3 自定义组件和模型

#### 注册云凭证组件

```javascript
// 不需要云凭证
plugin.register('cloud-credential', 'my-provisioner', false);

// 注册机器配置组件
plugin.register('machine-config', 'my-provisioner', () => import('./MyMachineConfig.vue'));
```

#### 集群模型扩展

实现 `IClusterModelExtension` 接口：

```javascript
export class MyClusterModel {
  useFor(cluster) {
    return cluster?.metadata?.annotations['ui.rancher/provider'] === 'my-provider';
  }

  get detailTabs() {
    return {
      machines:     true,
      logs:         true,
      registration: true,
      snapshots:    true,
      related:      true,
      events:       true,
      conditions:   true,
    };
  }

  machineProviderDisplay() { return '我的提供商'; }
  provisionerDisplay(cluster) { return '我的供应器'; }
  availableActions(cluster, actions) { return actions; }
}
```

#### 添加集群详情页选项卡

```javascript
plugin.addTab(
  TabLocation.RESOURCE_DETAIL_PAGE,
  {
    resource: ['provisioning.cattle.io.cluster'],
    context:  { provider: ExampleProvisioner.ID }
  },
  {
    name:      'custom',
    label:     '自定义选项卡',
    component: () => import('./ExampleTab.vue')
  }
);
```

#### 隐藏已停用的供应器卡片

```javascript
import { MANAGEMENT } from '@shell/config/types';

export class ExampleProvisioner implements IClusterProvisioner {
  constructor(context) { this.context = context; }

  get hidden() {
    const kontainerDriver = this.context.getters['management/byId'](
      MANAGEMENT.KONTAINER_DRIVER, 'my-provisioner'
    );
    return !kontainerDriver?.spec?.active;
  }
}
```

---

## 12. 高级主题

### 12.1 在已有产品中创建页面

以在 **Fleet** 产品中添加自定义页面为例：

#### product.ts

```typescript
export function init($extension: IPlugin, store: any) {
  const FLEET_PROD_NAME = 'fleet';
  const CUSTOM_PAGE_NAME = 'page1';

  const { configureType, virtualType, basicType } = $extension.DSL(store, FLEET_PROD_NAME);

  // 创建虚拟页面类型（使用 Fleet 的路由模式）
  virtualType({
    labelKey: 'some.translation.key',
    name:     CUSTOM_PAGE_NAME,
    route:    {
      name:   `c-cluster-${FLEET_PROD_NAME}-${CUSTOM_PAGE_NAME}`,
      params: { product: FLEET_PROD_NAME }
    }
  });

  // 注册到导航栏
  basicType(['provisioning.cattle.io.cluster', CUSTOM_PAGE_NAME]);
}
```

#### routing/extension-routing.ts

```typescript
import MyCustomPage from '../pages/myCustomPage.vue';

const FLEET_PROD_NAME = 'fleet';
const CUSTOM_PAGE_NAME = 'page1';

const routes = [
  {
    name:      `c-cluster-${FLEET_PROD_NAME}-${CUSTOM_PAGE_NAME}`,
    path:      `/c/:cluster/${FLEET_PROD_NAME}/${CUSTOM_PAGE_NAME}`,
    component: MyCustomPage,
    meta:      { product: FLEET_PROD_NAME }
  }
];
```

同样的模式适用于集群级产品（如 `apps`），只需要调整产品名称和路由模式。

---

## 13. 发布与分发

### 13.1 两种发布方式

| 方式 | 说明 | 输出位置 |
|------|------|---------|
| **Helm Chart** | 打包为 Helm Chart，提交到 GitHub 或 Helm 仓库 | `gh-pages` 分支（默认） |
| **扩展目录镜像（ECI）** | 打包为容器镜像推送到注册表 | `ghcr.io`（默认） |

### 13.2 GitHub Actions 自动发布

#### Helm Chart 工作流文件

放在 `.github/workflows/build.yaml`：

```yaml
name: Build and Release Extension Charts
on:
  workflow_dispatch:
  release:
    types: [released]

defaults:
  run:
    shell: bash
    working-directory: ./

jobs:
  build-extension-charts:
    uses: rancher/dashboard/.github/workflows/build-extension-charts.yml@master
    permissions:
      actions: write
      contents: write
      deployments: write
      pages: write
    with:
      target_branch: gh-pages
      tagged_release: ${{ github.ref_name }}
```

#### ECI 工作流文件

放在 `.github/workflows/build-catalog.yaml`：

```yaml
name: Build and Release Extension Catalog
on:
  workflow_dispatch:
  release:
    types: [released]

defaults:
  run:
    shell: bash
    working-directory: ./

jobs:
  build-extension-catalog:
    uses: rancher/dashboard/.github/workflows/build-extension-catalog.yml@master
    permissions:
      actions: write
      contents: read
      packages: write
    with:
      registry_target: ghcr.io
      registry_user: ${{ github.actor }}
      tagged_release: ${{ github.ref_name }}
    secrets:
      registry_token: ${{ secrets.GITHUB_TOKEN }}
```

### 13.3 发布命名规范

**重要**：根 package.json 的 `name` 必须与 `./pkg/*` 中的扩展包名称不同，否则 "Parse Extension Name" 步骤会失败。

#### Helm Chart 标签格式

标签必须匹配：`<扩展包文件夹名>-<版本号>`

例如：`my-awesome-extension-1.2.3`

#### ECI 标签格式

标签必须匹配：`<主扩展名称>-<版本号>`

例如：`my-extension-8.0.1`

### 13.4 GitHub Pages 配置（Helm Chart 发布前）

1. 在 GitHub 仓库中创建 `gh-pages` 分支
2. 进入 **Settings → Pages**
3. 在 **Source** 下选择 **GitHub Actions**

生成的 Helm 仓库 URL 格式：`https://<organization>.github.io/<repository>`

### 13.5 手动发布

#### 手动发布 Helm Chart

```bash
yarn publish-pkgs -s "my-organization/my-extension-repo" -b "production"
```

**生成目录**：
- `assets/` — 打包的 `.tgz` chart
- `charts/` — 包含 `Chart.yaml` 和 `values.yaml`
- `extensions/` — 压缩后的 JS 包
- `index.yaml` — Helm 仓库索引
- `tmp/` — 可直接推送的聚合目录

将 `tmp/` 下的文件提交到公开 GitHub 仓库，然后在 Rancher 中作为 Cluster Repository 添加（**Apps → Repositories**）。

#### 手动发布 ECI

```bash
# 仅构建
yarn publish-pkgs -c -r <REGISTRY> -o <ORGANIZATION>

# 构建并推送
yarn publish-pkgs -c -p -r <REGISTRY> -o <ORGANIZATION>
```

### 13.6 脚本选项

| 选项 | 参数 | 说明 |
|------|------|------|
| `-s` | `<repo>` | 目标 GitHub 仓库（org/name） |
| `-b` | `<branch>` | 目标分支 |
| `-t` | `<tag>` | GitHub release 标签 |
| `-f` | — | 强制构建，即使 chart 已存在 |
| `-c` | — | 作为容器镜像构建 |
| `-p` | — | 构建时推送容器镜像 |
| `-r` | `<name>` | 目标容器注册表 |
| `-o` | `<name>` | 注册表组织命名空间 |
| `-i` | `<prefix>` | 镜像前缀（默认：`ui-extension-`） |
| `-l` | — | 使用 Podman 构建 |

---

## 14. 性能优化

> 官方文档核心建议："To ensure UI performance is maintained please follow the sections in this group."

### 14.1 场景说明

Rancher 可能连接到包含大量资源的集群（例如一个导入集群中有 10,000 个 Pod，或跨多个集群有 20,000 个节点）。

### 14.2 旧版 vs 新版方式

| 方式 | 版本 | 行为 | 问题 |
|------|------|------|------|
| **旧版** | v2.12.0 之前 | 一次性通过 HTTP 获取某类型所有资源，通过 WebSocket 接收所有资源的更新 | 请求慢、内存占用高、每秒数百条 WebSocket 消息导致性能抖动 |
| **新版** | v2.12.0+ | 列表只获取单页资源（服务端分页），类型仍然被 watch 但 UI 只在变更时收到一次通知后重新按原有过滤条件拉取 | 性能显著改善 |

新版方式在 **Cluster Explorer** 中默认启用，其他区域在 v2.13.0 中更新。旧版方式可能在 v2.13.0 后逐步弃用。

### 14.3 扩展开发者需要做什么

扩展需要更新为使用新的通用组件和 Actions。详细检查清单参见：

- **更新全局配置**：`/extensions/next/performance/scaling/global-config`
- **更新列表**：`/extensions/next/performance/scaling/lists`
- **更新 Select 组件**：`/extensions/next/performance/scaling/selects`
- **更新请求**：`/extensions/next/performance/scaling/requests`

> 上述更新仅适用于命中 Rancher 内部 **Steve API**（`/v1/<resource>` 和 `/k8s/clusters/<cluster id>/v1/...`）的请求。直接调用 Norman API 或 Kube API 的请求不需要更新。

### 14.4 最佳实践

- 使用**懒加载**导入组件：`component: () => import('./MyComponent.vue')`
- 避免在扩展中包含过大的依赖
- 利用 Rancher Shell 提供的共享组件和 CSS 减少重复代码

---

## 15. 已知问题与故障排除

### 问题 1：Node 引擎与 `glob` 不兼容

**错误信息**：
```
error glob@<version>: The engine "node" is incompatible with this module
```

**解决方法**：在根 `package.json` 中添加 resolution：

```json
"resolutions": {
  "glob": "7.2.3"
}
```

### 问题 2：AWS SDK Node 引擎版本不匹配

**错误信息**：
```
error @aws-sdk/types@<version>: The engine "node" is incompatible with this module. Expected version ">=18.0.0". Got "16.20.2"
```

**解决方法**：在根 `package.json` 中添加 resolution：

```json
"resolutions": {
  "@aws-sdk/types": "3.714.0",
  "@aws-sdk/util-locate-window": "3.693.0"
}
```

### 常见调试技巧

1. **检查版本兼容性**：确保 `@rancher/shell` 版本与目标 Rancher 版本匹配
2. **Node.js 版本**：确认使用与 Shell 标签匹配的 Node.js 版本
3. **扩展名称唯一性**：根 package.json 的 name 与 pkg 中扩展包 name 不能相同
4. **路由 meta 必需**：所有路由定义中必须包含 `meta` 参数
5. **admin 权限**：测试扩展需要 admin 用户权限

---

## 16. 使用案例与示例

官方提供了完整的示例代码仓库：
https://github.com/rancher/ui-plugin-examples

### 五种主要扩展类型

| 类型 | 说明 |
|------|------|
| **顶级产品扩展** | 在顶级导航栏添加完整产品 |
| **集群级产品扩展** | 在集群详情级别集成 |
| **自定义 Node Driver UI** | 为第三方 node driver 提供自定义界面 |
| **自定义托管提供商 UI** | 为云托管 Kubernetes 提供商提供 UI |
| **产品注册示例（实验性）** | 注册新产品到 Rancher Dashboard 的实验模式 |

### 扩展目录

Rancher 扩展分为三个层级：

| 层级 | 说明 |
|------|------|
| **Prime** | SUSE 开发，面向 Rancher Prime 客户（如 Elemental、Harvester、Kubewarden） |
| **Partner** | SUSE 合作伙伴开发，默认安装的目录中可用（如 Nutanix、CloudCasa） |
| **Community** | 社区开发，SUSE 未审核，使用风险自负 |

### 如何将扩展添加到目录

1. Fork Rancher Dashboard 仓库
2. 在 `docusaurus/docs/extensions/catalog` 中创建 `<扩展名>.yaml` 文件
3. YAML 格式：

```yaml
name: "扩展名称"
author: "作者名"
authorUrl: "https://作者网站"
description: "简短描述（约 120 字符）"
url: "https://了解更多链接"
icon: "https://图标地址/48x48.png"
```

4. 提交 PR，审核通过后扩展即出现在目录页面

---

## 17. 变更日志

### Shell 3.1.0 — 日期未定

- **[BREAKING]** TypeScript 从 4.5.5 升级到 **5.6.3**
- 扩展开发者需要在项目中升级 TypeScript 到 5.6.3

### Shell 2.0.2 — 2024-11-01

- 移除扩展默认注解中 Kubernetes 版本的上限
- 更新 creators 包
- 小 bug 修复

### Shell 1.2.3 / 2.0.1 — 2024-07-09

- 小 bug 修复

### Shell 1.2.2 / 2.0.0 — 2024-07-01

- Shell 1.2.2：新 Shell 版本的首个发布（代码上与 0.5.3 类似）
- Shell 2.0.0：使 Shell 包兼容 Rancher 2.9 的各种修复

### Shell 0.5.3 — 2024-02-15

- Vue.extend → defineComponent 替换及修复

### Shell 0.5.2 — 2024-01-31

- 修复发布扩展工作流中的 "parse tag name" 检查

### Shell 0.5.1 — 2024-01-29

- 回退 Vue.extend → defineComponent 更改（由于对扩展有影响）

### Shell 0.5.0 — 2024-01-24

- 为扩展发布添加 GitLab workflow 支持

---

## 附录：关键参考资料

| 资源 | 链接 |
|------|------|
| 官方文档 | https://extensions.rancher.io/extensions/next/home |
| 示例代码 | https://github.com/rancher/ui-plugin-examples |
| Rancher Dashboard 源码 | https://github.com/rancher/dashboard |
| 组件与设计工具包 | https://rancher.github.io/storybook/ |
| Rancher 图标 | https://rancher.github.io/icons/ |
| 社区 Slack | https://slack.rancher.io/ |
| 扩展目录 | https://extensions.rancher.io/extensions/next/catalog |

---

> **文档版本**：基于 Rancher UI Extensions v3 文档（最后更新 2026-05-13）
> **整理日期**：2026-05-14
