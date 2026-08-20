import { execSync } from 'child_process';
import { existsSync, rmSync } from 'fs';
import { join } from 'path';

const distDir = join(process.cwd(), 'dist');

console.log('Building production bundle...');
execSync('npm run build', { stdio: 'inherit' });

console.log('Deploying dist to gh-pages branch on GitHub...');
const gitDir = join(distDir, '.git');
if (existsSync(gitDir)) {
  rmSync(gitDir, { recursive: true, force: true });
}

execSync('git init', { cwd: distDir, stdio: 'inherit' });
execSync('git checkout -B gh-pages', { cwd: distDir, stdio: 'inherit' });
execSync('git add -A', { cwd: distDir, stdio: 'inherit' });
execSync('git commit -m "Deploy to GitHub Pages"', { cwd: distDir, stdio: 'inherit' });
execSync('git remote add origin https://github.com/ESAK9781/MFR_Tool.git', { cwd: distDir, stdio: 'inherit' });
execSync('git push -u origin gh-pages --force', { cwd: distDir, stdio: 'inherit' });

if (existsSync(gitDir)) {
  rmSync(gitDir, { recursive: true, force: true });
}

console.log('\n Successfully deployed to gh-pages branch!');
