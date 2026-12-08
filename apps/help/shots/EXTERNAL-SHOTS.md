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
