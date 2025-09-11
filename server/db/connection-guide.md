# MongoDB SSL Connection Troubleshooting Guide

## Common SSL/TLS Error Solutions

### Error: `tlsv1 alert internal error`

This error typically occurs due to SSL/TLS handshake failures. Here are the solutions:

## 1. Check Your Connection String Format

**For MongoDB Atlas:**
```
mongodb+srv://username:password@cluster-name.mongodb.net/database-name?retryWrites=true&w=majority
```

**For Local MongoDB:**
```
mongodb://localhost:27017/database-name
```

## 2. Update Environment Variables

Create or update your `.env` file:

```bash
# For MongoDB Atlas
MONGO_URI=mongodb+srv://your-username:your-password@your-cluster.mongodb.net/your-database?retryWrites=true&w=majority

# For local MongoDB
MONGO_URI=mongodb://localhost:27017/your-database
```

## 3. Network Configuration

### MongoDB Atlas Settings:
1. Go to MongoDB Atlas Dashboard
2. Navigate to **Network Access**
3. Add your current IP address (or use `0.0.0.0/0` for testing)
4. Ensure **Database Access** has correct username/password

### Firewall Settings:
- Ensure port 27017 is open for local MongoDB
- For Atlas, ensure outbound HTTPS (443) is allowed

## 4. SSL/TLS Configuration Options

### Option A: Strict SSL (Recommended)
```typescript
const options = {
  ssl: true,
  sslValidate: true,
  serverSelectionTimeoutMS: 5000,
};
```

### Option B: Relaxed SSL (For testing)
```typescript
const options = {
  ssl: true,
  sslValidate: false,
  serverSelectionTimeoutMS: 5000,
};
```

### Option C: No SSL (Local development only)
```typescript
const options = {
  ssl: false,
  serverSelectionTimeoutMS: 5000,
};
```

## 5. Testing Your Connection

Run the troubleshooting script:
```bash
cd server
node db/troubleshoot-connection.js
```

## 6. Common Fixes by Error Type

### SSL Certificate Issues:
```bash
# Update system certificates
npm update
npm install -g ssl-root-cas
```

### Node.js Version Issues:
```bash
# Ensure you're using a compatible Node.js version
node --version  # Should be 14.x or higher
```

### DNS Resolution Issues:
```bash
# Test DNS resolution
nslookup your-cluster.mongodb.net
```

## 7. Advanced Debugging

Enable detailed logging:
```typescript
const options = {
  ssl: true,
  sslValidate: true,
  loggerLevel: 'debug',
  logger: console.log,
};
```

## 8. Alternative Connection Methods

### Using MongoDB Compass for Testing:
1. Download MongoDB Compass
2. Test your connection string
3. Verify credentials and network access

### Using Command Line:
```bash
# Test connection with MongoDB shell
mongosh "mongodb+srv://username:password@cluster.mongodb.net/database"
```

## 9. Environment-Specific Solutions

### Windows:
- Ensure Windows Defender allows Node.js
- Check if corporate firewall is blocking connections

### macOS/Linux:
- Check if `/etc/hosts` has any conflicting entries
- Ensure no VPN is interfering with the connection

## 10. Final Checklist

- [ ] Connection string format is correct
- [ ] Username and password are correct
- [ ] IP is whitelisted in MongoDB Atlas
- [ ] Network/firewall allows connections
- [ ] Node.js version is compatible
- [ ] MongoDB driver is updated
- [ ] SSL certificates are valid

## Quick Fix Commands

```bash
# Update all dependencies
npm update

# Clear npm cache
npm cache clean --force

# Reinstall node_modules
rm -rf node_modules package-lock.json
npm install

# Test connection
npm run dev
