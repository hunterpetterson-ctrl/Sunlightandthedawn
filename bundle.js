const fs = require('fs');
const path = require('path');

const dir = '/Users/hunterpetterson/.gemini/antigravity/scratch/sunlight_and_dawn';
let html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(dir, 'styles.css'), 'utf8');
const audio = fs.readFileSync(path.join(dir, 'src/audio.js'), 'utf8');
const sprites = fs.readFileSync(path.join(dir, 'src/sprites.js'), 'utf8');
const levels = fs.readFileSync(path.join(dir, 'src/levels.js'), 'utf8');
const game = fs.readFileSync(path.join(dir, 'src/game.js'), 'utf8');

// Replace CSS link with inline style
html = html.replace(/<link rel="stylesheet" href="styles\.css[^"]*">/, `<style>\n${css}\n</style>`);

// Replace script tags with inline script
const scriptTagsRegex = /<script defer src="src\/audio\.js[^"]*"><\/script>\s*<script defer src="src\/sprites\.js[^"]*"><\/script>\s*<script defer src="src\/levels\.js[^"]*"><\/script>\s*<script defer src="src\/game\.js[^"]*"><\/script>/;

const combinedScript = `<script>\n${audio}\n\n${sprites}\n\n${levels}\n\n${game}\n</script>`;

if (!scriptTagsRegex.test(html)) {
  console.error("Could not find script tags to replace!");
  process.exit(1);
}

html = html.replace(scriptTagsRegex, combinedScript);

fs.writeFileSync(path.join(dir, 'PLAY_SUNLIGHT_AND_DAWN.html'), html);
console.log('Successfully generated PLAY_SUNLIGHT_AND_DAWN.html (' + html.length + ' bytes)');
