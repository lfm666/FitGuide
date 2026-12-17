# FitGuide 旧版后端

> [!NOTE]
> [当前微信小程序](../README.md)使用本机收藏、训练计划和内置的 v3 动作目录，无需启动此服务。本文只适用于维护旧版 Spring Boot 服务。初始化 SQL 包含[首版 60 个动作](../assets/exercises.md)，中文目录构建脚本不会更新 MySQL。

## 本地运行

旧版服务使用 Spring Boot 3.5.9、JDK 21、Maven 3.9+、MyBatis-Plus 和 MySQL 5.7.18 或兼容版本。创建并选中空数据库 `fit_guide` 后，执行 [sql/init.sql](sql/init.sql)。已有数据库请先阅读下方迁移说明。

在仓库根目录打开终端。macOS 或 Linux 使用以下命令，按本地设置替换数据库连接信息。

```bash
cd fit-guide-backend
export MYSQL_ADDRESS='localhost:3306'
export MYSQL_USERNAME='root'
export MYSQL_PASSWORD='your-password'
mvn spring-boot:run
```

Windows PowerShell 可使用以下命令。

```powershell
cd fit-guide-backend
$env:MYSQL_ADDRESS='localhost:3306'
$env:MYSQL_USERNAME='root'
$env:MYSQL_PASSWORD='your-password'
mvn spring-boot:run
```

本地默认监听 `http://localhost:19000`，可从 [Swagger UI](http://localhost:19000/swagger-ui.html) 查看接口。在后端目录运行 `mvn test` 执行测试。[Dockerfile](Dockerfile) 使用多阶段构建，容器内默认端口为 8080。

## 运行配置

| 配置 | 是否必填 | 说明 |
| --- | --- | --- |
| `MYSQL_ADDRESS` | 是 | MySQL 地址，例如 `localhost:3306` |
| `MYSQL_USERNAME` | 是 | 数据库用户名 |
| `MYSQL_PASSWORD` | 是 | 数据库密码 |
| `SERVER_PORT` | 否 | 服务端口，本地配置默认 `19000`，Docker 默认 `8080` |

## 已有数据库迁移

若收藏表仍有指向动作表的外键，执行 [`sql/migrate-favorites-without-exercise.sql`](sql/migrate-favorites-without-exercise.sql) 删除该外键。尚未创建收藏表时，执行 [`docs/favorites-api-design.md`](docs/favorites-api-design.md) 中的建表语句。

已有数据库新增训练计划功能时，执行 [`sql/add-training-plans.sql`](sql/add-training-plans.sql)。

## 旧版后端 API 概览

所有接口统一返回 `{ code, message, data }`，成功状态码为 `00000`。

| 方法 | 路径 | 说明 | OpenID |
| --- | --- | --- | --- |
| `GET` | `/api/v1/catalog` | 获取动作目录，可按 `category`、`equipment` 筛选 | 不需要 |
| `GET` | `/api/v1/catalog/categories` | 获取训练部位 | 不需要 |
| `GET` | `/api/v1/catalog/equipments` | 获取器械列表 | 不需要 |
| `GET` | `/api/v1/exercises/{id}` | 获取动作详情 | 不需要 |
| `GET` | `/api/v1/favorites` | 获取当前用户收藏 ID | `X-WX-OPENID` |
| `PUT` / `DELETE` | `/api/v1/favorites/{id}` | 收藏 / 取消收藏 | `X-WX-OPENID` |
| `GET` / `POST` | `/api/v1/training-plans` | 查询 / 新建训练计划 | `X-WX-OPENID` |
| `PUT` / `DELETE` | `/api/v1/training-plans/{id}` | 更新 / 删除训练计划 | `X-WX-OPENID` |

仅旧版小程序通过云托管调用收藏与训练计划接口。本地调试接口时可手动设置 `X-WX-OPENID` 请求头。

例如，旧版单个动作的详情路径为 `/api/v1/exercises/seated-lat-pulldown`。使用本地收藏接口时，可对 `/api/v1/favorites/seated-lat-pulldown` 发起 PUT 或 DELETE 请求。

## 历史设计

- [首版目录服务](docs/backend-design.md)
- [云端收藏](docs/favorites-api-design.md)
- [训练计划](docs/training-plan-design.md)
