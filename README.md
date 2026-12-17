# Market Desk - 实时行情镜像起步项目

这是一个独立开发的浅色主题行情研究终端起步版。它不复制 TheClues 的受限页面、私有数据或算法；目前直接使用 Binance USDⓈ-M Futures 的公开行情接口，后续只有在取得数据接口文档和授权后，才添加 TheClues 数据连接器。

## 当前版本包含
- 驾驶舱：BTC/ETH 行情、全市场成交额、主流币 K 线
- 机会中心：USDT 合约涨跌幅/成交额筛选
- 市场中心：最新价、标记价格、资金费率、成交额
- 信号中心：仅展示简单的 24h 波动观察，不是第三方信号
- 历史统计：真实数据接入前的空状态
- 订阅中心：界面占位，不含支付功能
- 数据连接与设置：Binance 公开行情状态、TheClues 授权连接待接入

## 免费部署建议：Cloudflare Pages + GitHub
1. 在 GitHub 新建一个 Public 或 Private 仓库，例如 `market-desk`.
2. 把 把 `index.html`、`style.css`、`app.js`、`README.md` 上传到仓库根目录。
3. 登录 Cloudflare Dashboard，进入 Workers & Pages → Create → Pages → Connect to Git.
4. 选择刚才的 GitHub 仓库。
5. Framework preset 选 `None`；Build command 留空；Build output directory 填 `.`。
6. 点击 Save and Deploy。部署成功后会获得 `*.pages.dev` 的测试网址。

如果 Cloudflare 控制台页面与说明不同，以当前控制台的 Pages Git integration 指引为准。自定义域名通常需要你自己拥有域名；先用免费的 pages.dev 子域名测试即可。

## 手机端操作
- 建议用 Android Chrome 打开 GitHub 网站，必要时在浏览器菜单打开“桌面版网站”。
- 在仓库中选择 Add file → Upload files，上传 `index.html`、`style.css`、`app.js`。注意这三个网页文件放在仓库根目录，不要再套一层文件夹。
- 若手机无法同时上传多个文件，可先在仓库中创建 `public` 文件夹，再逐个用 Add file → Create new file 创建文件并粘贴内容；文件较长时更建议使用 GitHub 网页编辑器或电脑。
- 连接 Cloudflare 后，每次提交 GitHub 更新都会自动触发重新部署。

## 数据与安全
- Binance 公开行情接口不需要 API Key；此项目不包含下单、账户资产或自动交易。
- 浏览器会直接请求 Binance USDⓈ-M Futures 公共 REST/WebSocket 市场数据。具体可用性受 Binance 地区访问、网络和 API 限制影响。
- 不要把交易所 API Secret、账号密码或任何私钥写入前端代码或 GitHub。
- TheClues 的登录后内容、信号、研究结果和算法并未自动同步。要接入，需要对方提供可用 API/WebSocket 文档、授权凭证以及允许的使用/展示范围；密钥应放在服务端环境变量中。
- 免费计划有调用量和存储限制。Cloudflare Workers Free 当前公开文档列出 100,000 次请求/天等限制；静态资源与动态接口的额度规则不同。请查看部署时最新条款。
- 本项目是软件原型，不是投资建议，不应直接用于实盘决策。
