const fs = require('fs');
const path = require('path');
const archiver = require('archiver');

// Load environment variables if they exist
require('dotenv').config();

const outputDir = path.join(__dirname, '../dist');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir);
}

const outputPath = path.join(outputDir, 'vision-select.zip');
const output = fs.createWriteStream(outputPath);
const archive = archiver('zip', { zlib: { level: 9 } });

output.on('close', () => {
  console.log(`✅ Build complete! ZIP file created at: ${outputPath}`);
  console.log(`📦 Total bytes: ${archive.pointer()}`);
});

archive.on('error', (err) => { throw err; });

archive.pipe(output);

// Add directories and files
archive.directory('src/', 'src');
archive.directory('assets/', 'assets');
archive.file('manifest.json', { name: 'manifest.json' });
archive.file('README.md', { name: 'README.md' });
archive.file('LICENSE', { name: 'LICENSE' });

archive.finalize();
