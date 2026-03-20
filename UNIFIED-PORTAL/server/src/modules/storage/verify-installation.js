/**
 * Storage Module Installation Verification Script
 *
 * Run this script to verify the Storage Module installation:
 * node src/modules/storage/verify-installation.js
 */

const fs = require('fs');
const path = require('path');

const COLORS = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

const log = {
  success: (msg) => console.log(`${COLORS.green}✓${COLORS.reset} ${msg}`),
  error: (msg) => console.log(`${COLORS.red}✗${COLORS.reset} ${msg}`),
  warning: (msg) => console.log(`${COLORS.yellow}⚠${COLORS.reset} ${msg}`),
  info: (msg) => console.log(`${COLORS.cyan}ℹ${COLORS.reset} ${msg}`),
  section: (msg) => console.log(`\n${COLORS.blue}${msg}${COLORS.reset}`),
};

const storageDir = path.join(__dirname);
const serverDir = path.join(__dirname, '../../..');
const uploadsDir = path.join(serverDir, 'uploads');

// Required files
const requiredFiles = [
  'storage.module.ts',
  'storage.service.ts',
  'storage.controller.ts',
  'storage.service.spec.ts',
  'index.ts',
  'config/multer.config.ts',
  'dto/upload-file.dto.ts',
  'interfaces/uploaded-file.interface.ts',
  'constants/file-types.constants.ts',
  'decorators/file-upload.decorator.ts',
  'utils/file.utils.ts',
  'validators/file.validator.ts',
  'examples/usage.example.ts',
  'README.md',
  'QUICKSTART.md',
  'CHANGELOG.md',
  'MODULE_SUMMARY.md',
];

// Required upload directories
const uploadDirs = [
  'avatars',
  'credentials',
  'records',
  'others',
];

// Required dependencies in package.json
const requiredDependencies = [
  '@nestjs/common',
  '@nestjs/platform-express',
  '@nestjs/config',
  '@nestjs/swagger',
  'multer',
  'uuid',
];

const requiredDevDependencies = [
  '@types/multer',
  '@types/uuid',
];

let errors = 0;
let warnings = 0;

console.log('\n' + '='.repeat(60));
console.log('  Storage Module Installation Verification');
console.log('='.repeat(60));

// Check module files
log.section('Checking Module Files...');
requiredFiles.forEach((file) => {
  const filePath = path.join(storageDir, file);
  if (fs.existsSync(filePath)) {
    log.success(`Found: ${file}`);
  } else {
    log.error(`Missing: ${file}`);
    errors++;
  }
});

// Check upload directories
log.section('Checking Upload Directories...');
if (fs.existsSync(uploadsDir)) {
  log.success('Found: uploads/ directory');

  uploadDirs.forEach((dir) => {
    const dirPath = path.join(uploadsDir, dir);
    if (fs.existsSync(dirPath)) {
      log.success(`Found: uploads/${dir}/`);
    } else {
      log.warning(`Missing: uploads/${dir}/`);
      warnings++;
    }
  });
} else {
  log.warning('Missing: uploads/ directory (will be created automatically)');
  warnings++;
}

// Check package.json
log.section('Checking Dependencies...');
const packageJsonPath = path.join(serverDir, 'package.json');
if (fs.existsSync(packageJsonPath)) {
  const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));

  // Check dependencies
  requiredDependencies.forEach((dep) => {
    if (packageJson.dependencies && packageJson.dependencies[dep]) {
      log.success(`Found: ${dep} (${packageJson.dependencies[dep]})`);
    } else {
      log.error(`Missing dependency: ${dep}`);
      errors++;
    }
  });

  // Check devDependencies
  requiredDevDependencies.forEach((dep) => {
    if (packageJson.devDependencies && packageJson.devDependencies[dep]) {
      log.success(`Found: ${dep} (${packageJson.devDependencies[dep]})`);
    } else {
      log.warning(`Missing devDependency: ${dep}`);
      warnings++;
    }
  });
} else {
  log.error('package.json not found!');
  errors++;
}

// Check environment variables
log.section('Checking Environment Configuration...');
const envPath = path.join(serverDir, '.env');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');

  const requiredEnvVars = [
    'STORAGE_TYPE',
    'UPLOAD_PATH',
    'MAX_FILE_SIZE',
  ];

  requiredEnvVars.forEach((envVar) => {
    if (envContent.includes(envVar)) {
      log.success(`Found: ${envVar}`);
    } else {
      log.warning(`Missing environment variable: ${envVar}`);
      warnings++;
    }
  });
} else {
  log.warning('.env file not found');
  warnings++;
}

// Final summary
log.section('Installation Summary');
console.log(`\nTotal files checked: ${requiredFiles.length}`);
console.log(`Upload directories checked: ${uploadDirs.length}`);
console.log(`Dependencies checked: ${requiredDependencies.length + requiredDevDependencies.length}`);

console.log('\n' + '='.repeat(60));
if (errors === 0 && warnings === 0) {
  log.success('Installation verification PASSED! ✨');
  log.info('The Storage Module is ready to use.');
  console.log('\nNext steps:');
  console.log('1. Add StorageModule to your AppModule');
  console.log('2. Start the development server: npm run start:dev');
  console.log('3. Visit http://localhost:3001/api/docs to see the API');
} else if (errors === 0 && warnings > 0) {
  log.warning(`Installation verification PASSED with ${warnings} warning(s).`);
  log.info('The module should work, but some optional components are missing.');
} else {
  log.error(`Installation verification FAILED with ${errors} error(s) and ${warnings} warning(s).`);
  log.info('Please check the errors above and fix them before using the module.');
}
console.log('='.repeat(60) + '\n');

process.exit(errors > 0 ? 1 : 0);
