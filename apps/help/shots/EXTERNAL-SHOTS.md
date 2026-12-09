## Cài đặt & hạ tầng

- softcard-cloudflare-dns-proxied.webp | Cloudflare › domain › DNS › Records: bản ghi A đám mây cam bật | che IP máy chủ
- softcard-cloudflare-ssl-full-strict.webp | Cloudflare › domain › SSL/TLS › Overview: chọn Full (strict) | —
- softcard-cloudflare-authenticated-origin-pulls.webp | Cloudflare › SSL/TLS › Origin Server: bật Authenticated Origin Pulls | che nội dung chứng chỉ/khoá
- softcard-cloudflare-waf-skip-partner.webp | Cloudflare › Security › WAF › Custom rules › Create rule: rule Skip cho /chargingws/v2, /api/cardws, /api/rechargews, callback | che email/ID tài khoản
- softcard-cloudflare-rate-limit.webp | Cloudflare › Security › WAF › Rate limiting rules: rule API đối tác (600 req/phút, Block 1 phút) | che email/ID
- softcard-cronjob-org-create.webp | cron-job.org › Dashboard › Create cronjob: URL không có ?key=, Every 1 minute | che email
- softcard-cronjob-org-headers.webp | cron-job.org › cronjob › Advanced › Headers: header x-cron-key | BẮT BUỘC che giá trị key

## Cấu hình chung

- softcard-gmail-2step.webp | myaccount.google.com › Bảo mật › Xác minh 2 bước (đang bật) | che email, SĐT
- softcard-gmail-app-password.webp | myaccount.google.com/apppasswords: form tạo, đã gõ tên | che email, avatar
- softcard-gmail-app-password-result.webp | hộp thoại hiện mật khẩu 16 ký tự | làm mờ mật khẩu, email
- softcard-turnstile-keys.webp | Cloudflare › Turnstile › widget sau Add site: Site Key + Secret Key | làm mờ Secret, email
- softcard-recaptcha-keys.webp | google.com/recaptcha/admin › Create (chọn v3, điền tên miền) hoặc trang khoá | làm mờ secret, email
- softcard-hcaptcha-keys.webp | dashboard.hcaptcha.com › Sites: Site Key | làm mờ Secret nếu có
- softcard-botfather-newbot.webp | Telegram chat @BotFather sau /newbot, tin nhắn chứa token | làm mờ token
- softcard-userinfobot.webp | Telegram chat @userinfobot sau Start: dòng Id | làm mờ Id, tên, username
- softcard-oauth-google.webp | console.cloud.google.com/apis/credentials › Create credentials › OAuth client ID › Web application, Authorized redirect URIs | che project ID, secret
- softcard-oauth-github.webp | github.com/settings/developers › New OAuth App (Homepage URL, Authorization callback URL) | che secret
- softcard-oauth-gitlab.webp | gitlab.com/-/user_settings/applications › Add new application (Redirect URI, scope read_user) | che secret
- softcard-oauth-discord.webp | discord.com/developers/applications › app › OAuth2 (Client ID, Redirects) | làm mờ secret
- softcard-oauth-facebook.webp | developers.facebook.com/apps › app › Facebook Login › Settings › Valid OAuth Redirect URIs | che App secret
- softcard-oauth-microsoft.webp | entra.microsoft.com › App registrations › New registration (Redirect URI kiểu Web) | che tenant ID, secret
- softcard-r2-create-bucket.webp | Cloudflare › R2 › Create bucket | che account ID
- softcard-r2-api-token.webp | Cloudflare › R2 › Manage R2 API Tokens › Create API token (Object Read & Write, 1 bucket) | làm mờ key ở trang kết quả

## Website con

- softcard-cloudflare-token-permissions.webp | dash.cloudflare.com › My Profile › API Tokens › Create Token › Create Custom Token: phần Permissions (Zone·Zone·Edit, Zone·DNS·Edit, Zone·Zone Settings·Edit) + Account/Zone Resources | che tên tài khoản, email
- softcard-cloudflare-account-id.webp | Cloudflare dashboard › Overview, cột phải có Account ID | che phần lớn Account ID/Zone ID, email

## Mô-đun

- softcard-mcp-claude-connector.webp | claude.ai › Settings › Connectors › Add custom connector: dán https://<domain>/ingest/v2/private/mcp, chụp trước khi lưu | che email, avatar
- softcard-mcp-chatgpt-connector.webp | ChatGPT › thêm connector theo URL: dán URL MCP, chụp trước khi lưu | che email, tên workspace

## DEFEAT MMO Store

Ảnh chưa có: bài vẫn chạy bình thường, chỉ ẩn ảnh. Chụp xong lưu `shots/<tên>.webp`. Nhớ che khoá, secret, email, IP.

- `mmostore-mcp-claude-connector.webp` (ai-agent-mcp): claude.ai › Settings › Connectors: thêm custom connector bằng URL MCP
- `mmostore-mcp-chatgpt-connector.webp` (ai-agent-mcp): ChatGPT › Settings › Apps & Connectors: tạo connector bằng URL MCP
- `mmostore-ai-key-openai.webp` (ai-providers-models): OpenAI › API keys: tạo secret key
- `mmostore-ai-key-anthropic.webp` (ai-providers-models): Anthropic Console › API keys: tạo khoá
- `mmostore-ai-key-gemini.webp` (ai-providers-models): Google AI Studio › API keys
- `mmostore-cronjob-org-header.webp` (automation): cron-job.org › Create cronjob › Advanced: thêm header x-cron-key
- `mmostore-web2m-history-api.webp` (bank-transfer): Web2M: link API lịch sử giao dịch của tài khoản ngân hàng
- `mmostore-binance-api-create.webp` (binance-pay): Binance › API Management: tạo API key loại System generated
- `mmostore-binance-api-restrictions.webp` (binance-pay): Binance › API Management › Edit restrictions: chỉ bật Enable Reading, giới hạn IP máy chủ
- `mmostore-binance-pay-receive-qr.webp` (binance-pay): App Binance › Pay › Receive: mã QR nhận tiền
- `mmostore-turnstile-keys.webp` (captcha): Cloudflare › Turnstile: Site Key và Secret Key sau khi tạo widget
- `mmostore-recaptcha-keys.webp` (captcha): Google reCAPTCHA admin: tạo khoá Score based (v3)
- `mmostore-hcaptcha-keys.webp` (captcha): hCaptcha dashboard: Site Key và Secret Key
- `mmostore-cloudflare-dns-proxied.webp` (cloudflare-setup): Cloudflare › DNS › Records: bản ghi A bật proxy (mây cam)
- `mmostore-cloudflare-origin-certificate.webp` (cloudflare-setup): Cloudflare › SSL/TLS › Origin Server: tạo chứng chỉ Origin CA
- `mmostore-cloudflare-ssl-full-strict.webp` (cloudflare-setup): Cloudflare › SSL/TLS › Overview: chế độ Full (strict)
- `mmostore-cloudflare-authenticated-origin-pulls.webp` (cloudflare-setup): Cloudflare › SSL/TLS › Origin Server: bật Authenticated Origin Pulls
- `mmostore-cloudflare-waf-skip.webp` (cloudflare-setup): Cloudflare › Security › WAF › Custom rules: quy tắc Skip cho đường do máy gọi
- `mmostore-r2-api-token.webp` (file-storage): Cloudflare › R2 › Manage API tokens › Create API token
- `mmostore-telegram-botfather-token.webp` (general-settings): Telegram › BotFather: token sau khi tạo bot
- `mmostore-gtranslate-widget.webp` (languages): gtranslate.io: chọn widget và sao chép mã
- `mmostore-paypal-app-credentials.webp` (payment-gateways): PayPal Developer › Apps & Credentials: Client ID và Secret
- `mmostore-source-api-key.webp` (providers): Shop nguồn: trang API Keys, tạo key và secret
- `mmostore-search-console-sitemap.webp` (seo): Google Search Console › Sitemaps: gửi sitemap.xml
- `mmostore-gmail-app-password.webp` (smtp-email): Google Account › Mật khẩu ứng dụng
- `mmostore-oauth-google.webp` (social-login): Google Cloud Console: tạo OAuth client loại Web application
- `mmostore-oauth-discord.webp` (social-login): Discord Developer Portal › OAuth2 › Redirects
- `mmostore-oauth-github.webp` (social-login): GitHub: Register a new OAuth application
- `mmostore-oauth-gitlab.webp` (social-login): GitLab: tạo Application với scope read_user
- `mmostore-oauth-facebook.webp` (social-login): Meta for Developers › Facebook Login › Valid OAuth Redirect URIs
- `mmostore-oauth-microsoft.webp` (social-login): Microsoft Entra › App registrations › New registration
- `mmostore-oauth-zalo.webp` (social-login): Zalo for Developers: ID ứng dụng, khoá bí mật và Callback URL
- `mmostore-telegram-setdomain.webp` (social-login): Telegram › BotFather › /setdomain
- `mmostore-cloudflare-token-permissions.webp` (sub-sites-cloudflare): Cloudflare › Create Custom Token: 4 quyền và Zone Resources
- `mmostore-cloudflare-account-id.webp` (sub-sites-cloudflare): Cloudflare › Overview: Account ID ở cột bên phải
