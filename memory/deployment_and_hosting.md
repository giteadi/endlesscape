# Deployment & Server Infrastructure

This document details the live production deployment, hosting architecture, server locations, credentials mapping, and deployment workflows for **Endlesscape**.

---

## ✦ Production Server & VPS Specifications

| Property | Value | Notes |
| :--- | :--- | :--- |
| **Official Live Domain** | `https://endlesscape.com` | Live Production Domain with SSL |
| **Secondary Domain** | `https://www.endlesscape.com` | HTTPS auto-redirect |
| **Alternate Domain** | `https://getashokaazzwels.shop` | Managed in Hostinger Portfolio |
| **Public IPv4** | `195.35.45.17` | Static VPS IP |
| **Public IPv6** | `2a02:4780:12:1e1e::1` | Configured on Hostinger Cloud |
| **Profile 1 (Standard User)** | User: `aditya` \| Login Password: `1234` | SSH Key: `~/.ssh/id_ed25519` (Passphrase: `1234`) |
| **Profile 2 (Root / Admin)** | Switch: `sudo -i` \| Password: `RuhiRiya@12345` | System & domain services root |
| **Security Service** | Fail2ban (`f2b-sshd`) Active | Ban on repeated failed login attempts |
| **Hostinger VM ID** | `749165` | KVM 2 Plan (Data Center: 13) |
| **Hardware Specs** | 2 vCPUs, 8 GB RAM, 100 GB NVMe Disk | High performance |
| **Operating System** | Ubuntu 24.04 LTS (Noble Numbat) | 64-bit Linux |
| **Hostinger Firewall** | Group ID: `359929` (`default-security`) | Rules: SSH (22), HTTP (80), HTTPS (443) |
| **GitHub Repository** | `https://github.com/giteadi/endlesscape.git` | Branch: `main` |

---

## ✦ DNS Records (Hostinger DNS for endlesscape.com)

| Type | Name | Content | TTL | Purpose |
| :---: | :---: | :---: | :---: | :--- |
| **A** | `@` | `195.35.45.17` | 300 | Routes apex domain directly to Aditya VPS |
| **CNAME** | `www` | `endlesscape.com.` | 300 | Subdomain CNAME routing |
| **A** | `growso` | `217.21.91.86` | 1800 | Preserved subdomain |
| **A** | `servishield` | `217.21.91.86` | 1800 | Preserved subdomain |

---

## ✦ VPS Directory Layout & Locations

```
/home/aditya/
├── endlesscape/                            # Application Base Directory
│   ├── client/
│   │   └── dist/                           # Transferred React Production Build
│   │       ├── index.html
│   │       ├── favicon.svg
│   │       ├── icons.svg
│   │       └── assets/
│   │           ├── index-[hash].js
│   │           ├── index-[hash].css
│   │           ├── images/
│   │           └── videos/                 # 1080p and Mobile MP4 streams
│   ├── server/                             # Production Node.js API
│   │   ├── server.js
│   │   ├── package.json
│   │   ├── node_modules/
│   │   └── data/
│   │       └── database.json               # Persistent JSON database
│   └── deploy_nginx.sh                     # Automated deployment script

/var/www/
└── covershield/                            # Live Nginx Web Root Directory
    ├── index.html                          # Synced from client/dist/
    └── assets/                             # Synced static & video assets

/etc/nginx/
├── sites-available/covershield             # Primary Nginx Server Block
└── sites-enabled/covershield               # Symlink to sites-available
```

---

## ✦ Process Management (PM2)

The backend API is managed as a daemon using PM2 under user `aditya`.

- **Process Name**: `endlesscape-api`
- **Internal Port**: `5001` (Listens on `127.0.0.1:5001`)
- **Working Directory**: `/home/aditya/endlesscape/server`
- **Status Check**:
  ```bash
  pm2 status
  pm2 logs endlesscape-api --lines 50
  ```
- **Restart Command**:
  ```bash
  pm2 restart endlesscape-api
  ```

---

## ✦ Nginx Configuration

File: `/etc/nginx/sites-available/endlesscape` (with SSR proxy `@ssr` to Express on port `5001` for HTML, `sitemap.xml`, `robots.txt`, and `/api/`):

```nginx
server {
    server_name endlesscape.com www.endlesscape.com;
    root /var/www/covershield;
    index index.html;
    
    client_max_body_size 100M;
    
    # Serve static files if present, otherwise proxy to Express SSR (200/404, SEO tags, JSON-LD)
    location / {
        try_files $uri @ssr;
    }

    location @ssr {
        proxy_pass http://127.0.0.1:5001;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Reverse proxy to Node Express API
    location /api/ {
        proxy_pass http://127.0.0.1:5001/api/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    # High-performance caching for videos and static assets
    location ~* \.(mp4|webm|ogg|js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 30d;
        add_header Cache-Control "public, no-transform";
    }

    listen [::]:443 ssl ipv6only=on;
    listen 443 ssl;
    ssl_certificate /etc/letsencrypt/live/endlesscape.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/endlesscape.com/privkey.pem;
    include /etc/letsencrypt/options-ssl-nginx.conf;
    ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem;
}
```

---

## ✦ Access Profiles, Security & Fail2ban Rules

### 1. Dual Access Profiles

| Profile | Identifier | Password / Auth | Purpose & Permissions |
| :--- | :--- | :--- | :--- |
| **Profile 1 (Standard)** | `aditya` | Login Pass: `1234`<br>SSH Key: `~/.ssh/id_ed25519` (Passphrase: `1234`) | Application base: `/home/aditya/endlesscape`<br>Manages PM2 daemon (`endlesscape-api`), code syncing, and local builds. |
| **Profile 2 (Root / System)** | `root` | Switch via: `sudo -i`<br>Root Pass: `RuhiRiya@12345` | Manages root-level services: Nginx (`/etc/nginx`), Let's Encrypt SSL, web root `/var/www/covershield`, domain configs for `getashokaazzwels.shop`, and system daemons. |

### 2. Domain Management Under Root
- Primary domain: **`https://getashokaazzwels.shop`** (referred to as `get ashoka`)
- Nginx configuration: `/etc/nginx/sites-available/covershield`
- Live production web root: `/var/www/covershield`
- SSL certificates: `/etc/letsencrypt/live/getashokaazzwels.shop/`
- Elevated switch command:
  ```bash
  # From user aditya:
  sudo -i
  # Enter password: RuhiRiya@12345
  ```

### 3. Fail2ban Active Defense (`f2b-sshd`)
> [!CAUTION]
> **FAIL2BAN IS ACTIVELY ENFORCING IP BANS ON THIS SERVER.**  
> Multiple consecutive failed password or key authentication attempts will trigger an automatic, immediate IP ban from SSH. Always use the registered SSH key `~/.ssh/id_ed25519` or the exact credentials above. Never test speculative passwords.

- **Check Fail2ban Status & Banned IPs**:
  ```bash
  sudo fail2ban-client status sshd
  ```
- **Unban an IP Address** (if accidentally triggered):
  ```bash
  sudo fail2ban-client set sshd unbanip <IP_ADDRESS>
  # or
  sudo fail2ban-client unban <IP_ADDRESS>
  ```
- **Internal Database Credentials**: `Tiger@123`

---

## ✦ Full Update & Deployment Pipeline

To deploy new code updates:
1. **Unlock SSH key in `ssh-agent`** (avoids passphrase prompts & Fail2ban lockouts):
   ```bash
   sshpass -P "passphrase" -p "1234" ssh-add ~/.ssh/id_ed25519
   ```
2. **Lint & Build locally**:
   ```bash
   npm --prefix client run lint && npm --prefix client run build
   ```
3. **Sync files to VPS** (always exclude live `data/database.json`, `uploads`, and `.env` so production data is preserved):
   ```bash
   rsync -avz --delete -e "ssh -i ~/.ssh/id_ed25519" client/dist/ aditya@195.35.45.17:/home/aditya/endlesscape/client/dist/
   rsync -avz --exclude 'node_modules' --exclude 'data/database.json' --exclude 'uploads' --exclude '.env' -e "ssh -i ~/.ssh/id_ed25519" server/ aditya@195.35.45.17:/home/aditya/endlesscape/server/
   ```
4. **Execute deployment script & restart PM2 on VPS**:
   ```bash
   ssh -i ~/.ssh/id_ed25519 aditya@195.35.45.17 "echo 'RuhiRiya@12345' | sudo -S /home/aditya/endlesscape/deploy_nginx.sh && pm2 restart endlesscape-api"
   ```
