# VPS Deployment Checklist

## Image Upload Configuration
- **Max file size**: 50MB (increased from 10MB for Lightroom exports)
- **Image processing**: Automatic resize to 2000x2000px and WebP conversion
- **Storage**: `/public/uploads/` directory with subdirectories for photos, avatars, dev-projects

## Critical VPS Setup Steps

### 1. File Permissions
```bash
# Ensure upload directories are writable
chmod -R 755 public/uploads/
chown -R www-data:www-data public/uploads/  # or your web server user
```

### 2. Environment Variables
```bash
# Required for image processing
NODE_ENV=production
DATABASE_URL=your_database_url
```

### 3. Dependencies for Sharp (Image Processing)
```bash
# Ubuntu/Debian
sudo apt-get update
sudo apt-get install libvips-dev

# CentOS/RHEL
sudo yum install vips-devel

# Or use Sharp's precompiled binaries
npm install --platform=linux --arch=x64 sharp
```

### 4. Static File Serving
Ensure your web server (Nginx/Apache) serves static files from the `public/` directory:

**Nginx Example:**
```nginx
location /uploads/ {
    alias /path/to/your/app/public/uploads/;
    expires 1y;
    add_header Cache-Control "public, immutable";
}
```

### 5. Build and Deploy
```bash
# Build the application
npm run build

# Start in standalone mode
npm start
```

## Image Processing Verification
After deployment, test image uploads:
1. Upload a test photo via admin panel
2. Check files exist: `public/uploads/photos/[uuid].webp`
3. Verify images load in browser
4. Check thumbnails are generated

## Troubleshooting Images Not Loading
1. **Check file paths**: Ensure `/public/uploads/` exists and is accessible
2. **Verify permissions**: Web server must have read access to upload directories
3. **Check Sharp installation**: Run `npm ls sharp` to confirm it's installed
4. **Monitor logs**: Check for Sharp processing errors in application logs
5. **Test static serving**: Directly access an image URL in browser

## Performance Considerations
- Images are automatically optimized (WebP format, resized)
- Consider CDN for large-scale deployments
- Monitor disk space for uploaded images
