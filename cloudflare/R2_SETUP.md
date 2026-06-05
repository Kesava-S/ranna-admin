# Cloudflare R2 Setup — Store Display File Storage

## Step 1 — Create R2 Bucket
1. Go to https://dash.cloudflare.com
2. Left sidebar → R2 Object Storage
3. Click "Create Bucket"
4. Bucket name: ranna-admin
5. Region: Automatic
6. Click Create

## Step 2 — Enable Public Access (for viewing uploaded posters)
1. Click your bucket → Settings tab
2. Public Access → Enable
3. Copy the public bucket URL
4. Add to .env.local as CLOUDFLARE_R2_PUBLIC_URL

## Step 3 — Create API Token
1. R2 → Manage R2 API Tokens
2. Click "Create API Token"
3. Permissions: Object Read & Write
4. Scope: Specific bucket → ranna-admin
5. Click Create
6. Copy:
   - Access Key ID → CLOUDFLARE_R2_ACCESS_KEY_ID
   - Secret Access Key → CLOUDFLARE_R2_SECRET_ACCESS_KEY

## Step 4 — Get Account ID
1. Any Cloudflare dashboard page
2. Right sidebar → Account ID
3. Copy → CLOUDFLARE_R2_ACCOUNT_ID

## Step 5 — Add all to .env.local
CLOUDFLARE_R2_ACCOUNT_ID=xxxx
CLOUDFLARE_R2_ACCESS_KEY_ID=xxxx
CLOUDFLARE_R2_SECRET_ACCESS_KEY=xxxx
CLOUDFLARE_R2_BUCKET_NAME=ranna-admin
CLOUDFLARE_R2_PUBLIC_URL=https://pub-xxxx.r2.dev

## Step 6 — Test Upload
1. npm run dev
2. Go to Store Display → Dalston tab
3. Click "Upload Photo" on any poster
4. Select an image
5. Should upload and show thumbnail
6. Check Cloudflare R2 dashboard → ranna-admin bucket → store-display folder

## Folder Structure in R2 Bucket:
ranna-admin/
└── store-display/
    ├── dalston/
    │   ├── cctv-monitoring/
    │   ├── insurance-poster/
    │   └── ... (one folder per poster)
    ├── bow/
    ├── southwoodford/
    ├── old-kent-road/
    └── walthamstow/
