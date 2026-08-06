# Starity Website — AWS Deployment Guide

## Current Status: ✅ Fully Deployed (HTTPS + Custom Domain)

The website is deployed on S3 + CloudFront with HTTPS and custom domain `starity.co`.

### Live URLs

```
https://starity.co
https://www.starity.co
https://dwvf38d61ug7h.cloudfront.net  (CloudFront direct)
```

---

## AWS Account & Resources

| Resource | Identifier | Region |
|----------|-----------|--------|
| AWS Account | `849076101268` | — |
| S3 Bucket | `starity-co-website` | ap-south-1 (Mumbai) |
| CloudFront Distribution | `E1F051MHRY17XB` | Global |
| CloudFront Domain | `dwvf38d61ug7h.cloudfront.net` | Global |
| CloudFront OAC | `E2JPVK5TDJFSCI` | Global |
| ACM Certificate | `2cdb3ba9-01c6-463f-a94d-998f3d518aa2` | us-east-1 (Virginia) |
| Route53 Hosted Zone | `Z0020461ANNRGCG35YE8` | Global |
| Domain | `starity.co` | — |

---

## Step-by-Step Deployment (What Was Done)

### Step 1: Create S3 Bucket

**CLI:**
```bash
aws s3 mb s3://starity-co-website --region ap-south-1
```

**Console (UI):**
1. Go to **S3** → **Create bucket**
2. Bucket name: `starity-co-website`
3. Region: `Asia Pacific (Mumbai) ap-south-1`
4. Leave all defaults → **Create bucket**

---

### Step 2: Block Public Access on S3

**CLI:**
```bash
aws s3api put-public-access-block \
  --bucket starity-co-website \
  --public-access-block-configuration \
  BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
```

**Console (UI):**
1. Go to **S3** → `starity-co-website` → **Permissions**
2. **Block public access** → Edit → Check all 4 boxes → Save → Type `confirm`

---

### Step 3: Upload Website Files to S3

**CLI:**
```bash
aws s3 sync ./public/ s3://starity-co-website/ --delete
```

**Console (UI):**
1. Go to **S3** → `starity-co-website` → **Upload**
2. Drag & drop all contents of the `public/` folder (not the folder itself — the files inside it)
3. Maintain folder structure: `assets/`, `index.html`, all `.html` files at root level
4. Click **Upload**

---

### Step 4: Request ACM Certificate (us-east-1 — required for CloudFront)

**CLI:**
```bash
aws acm request-certificate \
  --region us-east-1 \
  --domain-name starity.co \
  --subject-alternative-names "*.starity.co" \
  --validation-method DNS
```

**Result:** Certificate ARN = `arn:aws:acm:us-east-1:849076101268:certificate/2cdb3ba9-01c6-463f-a94d-998f3d518aa2`

**Console (UI):**
1. **Switch region to us-east-1 (N. Virginia)** — this is mandatory for CloudFront
2. Go to **Certificate Manager (ACM)** → **Request certificate**
3. Certificate type: Public
4. Domain name: `starity.co`
5. Add another name: `*.starity.co`
6. Validation method: DNS validation
7. Click **Request**

---

### Step 5: Add DNS Validation Record in Route53

**CLI:**
```bash
aws route53 change-resource-record-sets \
  --hosted-zone-id Z0020461ANNRGCG35YE8 \
  --change-batch '{
    "Changes": [{
      "Action": "UPSERT",
      "ResourceRecordSet": {
        "Name": "_6f3f22ef942be64fccfb7c2ebd607546.starity.co.",
        "Type": "CNAME",
        "TTL": 300,
        "ResourceRecords": [{
          "Value": "_18f3a71aa266de885929cb9e9ba447dc.jkddzztszm.acm-validations.aws."
        }]
      }
    }]
  }'
```

**Console (UI):**
1. Go to **Route53** → **Hosted zones** → `starity.co`
2. **Create record**
3. Record name: `_6f3f22ef942be64fccfb7c2ebd607546`
4. Record type: CNAME
5. Value: `_18f3a71aa266de885929cb9e9ba447dc.jkddzztszm.acm-validations.aws.`
6. TTL: 300
7. Click **Create records**

> Or from ACM console: Click **Create records in Route 53** button (auto-creates it)

Wait 5-30 minutes for certificate status to change to "Issued".

---

### Step 6: Create CloudFront Origin Access Control (OAC)

**CLI:**
```bash
aws cloudfront create-origin-access-control \
  --origin-access-control-config \
  Name=starity-co-oac,Description=OAC\ for\ starity.co\ website,SigningProtocol=sigv4,SigningBehavior=always,OriginAccessControlOriginType=s3
```

**Result:** OAC ID = `E2JPVK5TDJFSCI`

**Console (UI):**
1. Go to **CloudFront** → **Origin access** (left sidebar) → **Create control setting**
2. Name: `starity-co-oac`
3. Description: `OAC for starity.co website`
4. Signing protocol: `Sigv4`
5. Signing behavior: `Always`
6. Origin type: `S3`
7. Click **Create**

---

### Step 7: Create CloudFront Distribution

**CLI:**
```bash
aws cloudfront create-distribution --distribution-config '{
  "CallerReference": "starity-co-20260809-v2",
  "Comment": "Starity AI Coach - starity.co",
  "DefaultRootObject": "index.html",
  "Enabled": true,
  "Origins": {
    "Quantity": 1,
    "Items": [{
      "Id": "S3-starity-co-website",
      "DomainName": "starity-co-website.s3.ap-south-1.amazonaws.com",
      "S3OriginConfig": { "OriginAccessIdentity": "" },
      "OriginAccessControlId": "E2JPVK5TDJFSCI"
    }]
  },
  "DefaultCacheBehavior": {
    "TargetOriginId": "S3-starity-co-website",
    "ViewerProtocolPolicy": "redirect-to-https",
    "AllowedMethods": { "Quantity": 2, "Items": ["GET", "HEAD"] },
    "CachePolicyId": "658327ea-f89d-4fab-a63d-7e88639e58f6",
    "Compress": true
  },
  "CustomErrorResponses": {
    "Quantity": 1,
    "Items": [{
      "ErrorCode": 403,
      "ResponsePagePath": "/index.html",
      "ResponseCode": "200",
      "ErrorCachingMinTTL": 10
    }]
  },
  "PriceClass": "PriceClass_200"
}'
```

**Result:** Distribution ID = `E1F051MHRY17XB`, Domain = `dwvf38d61ug7h.cloudfront.net`

**Console (UI):**
1. Go to **CloudFront** → **Create distribution**
2. **Origin domain**: Select `starity-co-website.s3.ap-south-1.amazonaws.com`
3. **Origin access**: Select "Origin access control settings (recommended)"
4. Select OAC: `starity-co-oac`
5. **Viewer protocol policy**: Redirect HTTP to HTTPS
6. **Allowed HTTP methods**: GET, HEAD
7. **Cache policy**: `CachingOptimized`
8. **Compress objects automatically**: Yes
9. **Default root object**: `index.html`
10. **Price class**: Use North America, Europe, Asia, Middle East, and Africa
11. **Custom error responses** → Create:
    - HTTP error code: `403`
    - Customize error response: Yes
    - Response page path: `/index.html`
    - HTTP response code: `200`
    - Error caching minimum TTL: `10`
12. Click **Create distribution**

---

### Step 8: Add S3 Bucket Policy (Allow CloudFront Only)

**CLI:**
```bash
aws s3api put-bucket-policy --bucket starity-co-website --policy '{
  "Version": "2012-10-17",
  "Statement": [{
    "Sid": "AllowCloudFrontServicePrincipal",
    "Effect": "Allow",
    "Principal": { "Service": "cloudfront.amazonaws.com" },
    "Action": "s3:GetObject",
    "Resource": "arn:aws:s3:::starity-co-website/*",
    "Condition": {
      "StringEquals": {
        "AWS:SourceArn": "arn:aws:cloudfront::849076101268:distribution/E1F051MHRY17XB"
      }
    }
  }]
}'
```

**Console (UI):**
1. Go to **S3** → `starity-co-website` → **Permissions** → **Bucket policy** → Edit
2. Paste the policy above
3. Save

> Note: If you created the distribution via console, CloudFront shows a banner "Copy policy" — click it and apply to S3.

---

### Step 9: Update CloudFront with Custom Domain + SSL

After the ACM certificate is issued, update the distribution to add aliases and the cert.

**CLI:**
```bash
# Get current config and ETag first:
aws cloudfront get-distribution-config --id E1F051MHRY17XB

# Then update (use the ETag from above as --if-match):
aws cloudfront update-distribution --id E1F051MHRY17XB --if-match <ETAG> --distribution-config '{
  ... (full config with these additions) ...
  "Aliases": {
    "Quantity": 2,
    "Items": ["starity.co", "www.starity.co"]
  },
  "ViewerCertificate": {
    "ACMCertificateArn": "arn:aws:acm:us-east-1:849076101268:certificate/2cdb3ba9-01c6-463f-a94d-998f3d518aa2",
    "SSLSupportMethod": "sni-only",
    "MinimumProtocolVersion": "TLSv1.2_2021"
  }
}'
```

**Console (UI):**
1. Go to **CloudFront** → Select distribution `E1F051MHRY17XB` → **General** tab → **Edit**
2. **Alternate domain name (CNAME)**: Add `starity.co` and `www.starity.co`
3. **Custom SSL certificate**: Select `starity.co (2cdb3ba9...)`
4. **Security policy**: TLSv1.2_2021
5. Save changes

---

### Step 10: Add Route53 DNS Records Pointing to CloudFront

**CLI:**
```bash
aws route53 change-resource-record-sets \
  --hosted-zone-id Z0020461ANNRGCG35YE8 \
  --change-batch '{
    "Changes": [
      {
        "Action": "UPSERT",
        "ResourceRecordSet": {
          "Name": "starity.co.",
          "Type": "A",
          "AliasTarget": {
            "HostedZoneId": "Z2FDTNDATAQYW2",
            "DNSName": "dwvf38d61ug7h.cloudfront.net.",
            "EvaluateTargetHealth": false
          }
        }
      },
      {
        "Action": "UPSERT",
        "ResourceRecordSet": {
          "Name": "www.starity.co.",
          "Type": "A",
          "AliasTarget": {
            "HostedZoneId": "Z2FDTNDATAQYW2",
            "DNSName": "dwvf38d61ug7h.cloudfront.net.",
            "EvaluateTargetHealth": false
          }
        }
      },
      {
        "Action": "UPSERT",
        "ResourceRecordSet": {
          "Name": "starity.co.",
          "Type": "AAAA",
          "AliasTarget": {
            "HostedZoneId": "Z2FDTNDATAQYW2",
            "DNSName": "dwvf38d61ug7h.cloudfront.net.",
            "EvaluateTargetHealth": false
          }
        }
      },
      {
        "Action": "UPSERT",
        "ResourceRecordSet": {
          "Name": "www.starity.co.",
          "Type": "AAAA",
          "AliasTarget": {
            "HostedZoneId": "Z2FDTNDATAQYW2",
            "DNSName": "dwvf38d61ug7h.cloudfront.net.",
            "EvaluateTargetHealth": false
          }
        }
      }
    ]
  }'
```

> Note: `Z2FDTNDATAQYW2` is the fixed CloudFront hosted zone ID (same for all distributions).

**Console (UI):**
1. Go to **Route53** → **Hosted zones** → `starity.co`
2. **Create record**:
   - Record name: (leave empty for root)
   - Record type: A
   - Toggle **Alias**: Yes
   - Route traffic to: **Alias to CloudFront distribution**
   - Select: `dwvf38d61ug7h.cloudfront.net`
   - Click **Create records**
3. Repeat for:
   - `starity.co` → AAAA alias → CloudFront
   - `www.starity.co` → A alias → CloudFront
   - `www.starity.co` → AAAA alias → CloudFront

---

## DNS Records Summary (Route53 — Hosted Zone Z0020461ANNRGCG35YE8)

| Name | Type | Value |
|------|------|-------|
| `starity.co` | A | Alias → `dwvf38d61ug7h.cloudfront.net` |
| `starity.co` | AAAA | Alias → `dwvf38d61ug7h.cloudfront.net` |
| `www.starity.co` | A | Alias → `dwvf38d61ug7h.cloudfront.net` |
| `www.starity.co` | AAAA | Alias → `dwvf38d61ug7h.cloudfront.net` |
| `_6f3f22ef942be64fccfb7c2ebd607546.starity.co` | CNAME | `_18f3a71aa266de885929cb9e9ba447dc.jkddzztszm.acm-validations.aws.` |
| `starity.co` | NS | AWS nameservers (auto-created) |
| `starity.co` | SOA | (auto-created) |

---

## Important: Domain Registrar Nameservers

For `starity.co` to resolve, your domain registrar must have these Route53 nameservers set:

```
ns-1444.awsdns-52.org
ns-1797.awsdns-32.co.uk
(check Route53 NS record for the other 2)
```

If the domain was registered outside AWS, update the nameservers at your registrar (GoDaddy, Namecheap, etc.) to point to these.

---

## Redeployment (After File Changes)

```bash
# Upload changed files
aws s3 sync ./public/ s3://starity-co-website/ --delete

# Invalidate CloudFront cache
aws cloudfront create-invalidation --distribution-id E1F051MHRY17XB --paths "/*"
```

**Console (UI):**
1. Upload new files to S3 bucket `starity-co-website`
2. Go to **CloudFront** → `E1F051MHRY17XB` → **Invalidations** → **Create invalidation**
3. Object paths: `/*`
4. Click **Create invalidation**

---

## Architecture

```
User Browser
    │
    ▼ (HTTPS)
┌─────────────────────────┐
│  CloudFront (CDN)        │
│  dwvf38d61ug7h.cf.net   │
│  Aliases: starity.co,    │
│  www.starity.co          │
│  SSL: ACM cert (us-east-1)│
└───────────┬─────────────┘
            │ (OAC: E2JPVK5TDJFSCI)
            ▼
┌─────────────────────────┐
│  S3: starity-co-website  │
│  Region: ap-south-1      │
│  (Private — CF only)     │
└─────────────────────────┘
```

---

## Notes

- CloudFront ACM certificates **must** be in `us-east-1` — this is an AWS requirement, not a choice
- `Z2FDTNDATAQYW2` is the fixed CloudFront hosted zone ID used in all Route53 alias records
- S3 bucket is private (public access blocked) — only CloudFront can read via OAC
- Custom error response maps 403 → `/index.html` (handles direct URL access to paths without trailing .html)
- Cache invalidation takes 1-5 minutes to propagate globally
