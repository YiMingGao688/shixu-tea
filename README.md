# 时序茶事

二十四节气茶饮与香氛 App 第一版。游客可以浏览节气和试配茶香。登录后可保存配方、收藏、打卡、笔记和偏好。

<p align="center">
  <a href="docs/preview/home.png"><img src="docs/preview/home.png" alt="时序茶事首页" width="180"></a>
  <a href="docs/preview/seasons.png"><img src="docs/preview/seasons.png" alt="四季节气图鉴" width="180"></a>
  <a href="docs/preview/brew.png"><img src="docs/preview/brew.png" alt="茶底与空间香氛调配" width="180"></a>
  <a href="docs/preview/pour.png"><img src="docs/preview/pour.png" alt="交互注茶" width="180"></a>
</p>
<p align="center">首页 · 节气图鉴 · 调配茶香 · 注茶互动</p>

## 本地体验

HBuilderX 打开 `app` 目录，IntelliJ IDEA 以 Maven 工程打开 `backend/pom.xml`。本机验证使用 Node.js 24、JDK 21、Maven 3.9 和 uni-app 编译器 4.76。以下 PowerShell 命令从项目根目录开始。

在前端终端执行

```powershell
Set-Location .\app
npm.cmd ci
npm.cmd run dev:h5
```

首次安装或锁文件更新时执行 `npm.cmd ci` 即可。开发预览默认在 [本机 5173 端口](http://127.0.0.1:5173/)，接口通过开发代理转发到本机 9024 端口。

本机的时序茶事 MySQL 实例独立运行，未注册为 Windows 服务。电脑重启后，先在项目根目录运行下面的 PowerShell 命令。脚本只启动已经初始化的实例，端口被其他程序占用时会停止并提示。

```powershell
.\backend\scripts\start-local-mysql.ps1
```

然后在 IDEA 运行 `cn.shixu.TeaApplication`，工作目录设为 `backend`，活动配置留空。也可在项目根目录启动后端

```powershell
Set-Location .\backend
mvn.cmd spring-boot:run
```

本机从 `backend/.local/shixu-mysql.properties` 读取专用连接信息，默认使用 `mysql`。没有该配置的环境默认使用 `demo`，显式指定 `demo` 也能切回内存模式。演示数据会随进程退出而清空。

账号和手记保存在 MySQL 中。登录时加载账号手记，每次修改由服务端确认后显示结果。用户令牌仅保存在运行时内存，重新打开后回到游客状态。旧版同账号本机手记仅在服务端没有手记时导入。

## 体验路线

1. 首页会按设备本地日期展示当前节气。滑动山水或点按刻度预览其他节气。点右上的音符播放或暂停琴声，点日历打卡。
2. 「节气」切换季节，查看六个节气的物候、地方习俗和生活建议。历法的一轮从立春到次年大寒。
3. 从茶香卡片进入冲泡说明，收藏当前组合，或点「去调配」。也可直接点底栏中间的茶盏。
4. 在调配页左右拖动茶盏，换茶底、调浓淡，再点「注茶」。香氛是单独的空间闻香搭配。向下滚动可保存组合和填写品鉴笔记，右上角导出分享图。
5. 雅集提供本地短片和图文。我的页面可看配方、收藏和笔记，并选择茶感和香调偏好。推荐规则不做医学判断。
6. 登录后，在「调配茶香」点「AI 创作」。茶饮文案可以编辑和复制。节气贺卡可选择祝福对象，编辑标题和正文，再预览并导出 PNG。默认草稿也支持编辑和导出。

## 构建和回归

```powershell
Set-Location .\app
npm.cmd test
npm.cmd run typecheck
npm.cmd run build:h5
npm.cmd run build:app
Set-Location ..\backend
mvn.cmd verify
```

- H5 发布资源位于 `app/dist/build/h5`。部署时以站点根目录提供静态文件，并将 `/api` 反向代理到 Java 服务。
- App 运行资源位于 `app/dist/build/app`。可以在 HBuilderX 打开前端工程，使用运行到手机或模拟器功能。正式发行还需为项目绑定 DCloud AppID、确定 Android 包名及签名。仓库没有为此创建凭据。
- App 支持离线浏览和试配。登录和保存需要连接后端。真机可在忽略提交的 `app/.env.local` 中将 `VITE_API_BASE` 设为手机可访问的后端地址，地址结尾省略 `/api`。本机后端默认监听回环地址。
- WebGL 2 可用时由 renderjs 驱动 Three.js，设备不支持时自动切换到可变茶色和浓度的 CSS 茶盏。动效遵循系统的减少动态效果设置。

## 数据与接口

节气、配方和香调目录在 `app/src/domain/catalog.ts`，日期逻辑在 `app/src/domain/calendar.ts`。v1 手记以数组下标关联节气、茶与香。扩充目录时须保留原序号，并同步检查后端范围校验。

| 接口 | 用途 |
| --- | --- |
| POST /api/register | 注册并获取登录令牌 |
| POST /api/login | 登录并获取登录令牌 |
| GET /api/diary | 获取本人手记及其版本，须携带 Bearer 令牌 |
| PUT /api/diary | 保存本人手记，须携带 Bearer 令牌。版本冲突时返回 409 |
| POST /api/creative/generate | 从选中的配方生成茶饮文案或节气贺卡草稿，须携带 Bearer 令牌 |

AI 创作通过 Spring AI 2.0.4 接入百炼的 `deepseek-v4.1-flash-1017`。后端启动时从 `backend/.local/shixu-ai.properties` 读取 `shixu.ai.api-key`。未配置密钥时仍可编辑默认草稿。模型只接收配方目录中的名称、浓度和所选祝福对象。贺卡由客户端绘制。

后端使用 Spring Boot、Spring Security 和 MyBatis-Plus。`mysql` 配置读取 `SHIXU_JDBC_URL`、`SHIXU_DB_USER`、`SHIXU_DB_PASSWORD`。建表脚本见 [schema.sql](sql/schema.sql)，本机已执行，后端启动不会重复建表。

### 本机 Navicat 连接

| 项目 | 本机设置 |
| --- | --- |
| MySQL | `127.0.0.1`，端口 `3324` |
| 数据库 | `shixu_tea`，字符集 `utf8mb4` |
| Navicat 账号 | `shixu`，密码见 `backend/.local/navicat-password.txt` |
| SSL | 本机连接可不勾选「使用 SSL」，证书留空。若启用 SSL，可使用 `backend/.local/mysql-ca.pem`。 |
| 数据目录 | `%LOCALAPPDATA%\ShixuTea\mysql-3324\data` |

Navicat 账号仅对本项目库有数据读写及查看视图权限。后端单独使用 `shixu_app`，只可查询、新增账号和更新 `diary`。偏好、打卡、配方、收藏和笔记保存在 `tea_account.diary`。连接凭据保存在本机的 `backend/.local` 中。

## 资料和素材

节气顺序及昼夜变化可参阅[香港天文台的节气说明](https://www.hko.gov.hk/tc/gts/time/24solarterms.htm)及[2026 年公历农历对照表](https://www.hko.gov.hk/tc/gts/time/calendar/pdf/files/2026.pdf)。节气文化背景见[联合国教科文组织资料](https://ich.unesco.org/en/RL/the-twenty-four-solar-terms-knowledge-of-time-and-practices-developed-in-china-through-observation-of-the-sun-s-annual-motion-00647)。文中短句、冲泡建议和茶香搭配为本应用编写，地方习俗不代表所有地区。

- [四季山水、器物图集及生成提示词](docs/artwork.md)
- [应用操作录屏](docs/preview/shixu.mp4)
- [uni-app 的 renderjs](https://uniapp.dcloud.net.cn/tutorial/renderjs.html) 和 [HBuilderX 使用说明](https://uniapp.dcloud.net.cn/quickstart-hx.html)
- [节气历法库](https://github.com/6tail/lunar-typescript)、[Three.js](https://threejs.org/)、[Spring Security JWT](https://docs.spring.io/spring-security/reference/servlet/oauth2/resource-server/jwt.html)
