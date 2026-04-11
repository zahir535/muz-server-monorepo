# muz-server-monorepo

### Creating new app

1. Create the new directory
2. Init the yarn

```
yarn init -y
```

3. Install new dependency to package

```javascript
// install dependencies
yarn workspace <package-name> add cors dotenv express ws kafkajs

// install dev dependencies
yarn workspace <package-name> add -D @types/body-parser @types/cors @types/express @types/node nodemon pre-commit rimraf ts-node typescript

```

3. Run scripts from package

```javascript
yarn workspace <package-name> start
```
