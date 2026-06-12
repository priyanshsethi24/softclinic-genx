const path = require('path');
const fs = require('fs');
const util = require('util');

// get application version from package.json
const appVersion = require('../package.json').version;

// promisify core API's
const readDir = util.promisify(fs.readdir);
const writeFile = util.promisify(fs.writeFile);
const readFile = util.promisify(fs.readFile);

console.log('\nRunning post-build tasks');

const distDir = path.join(__dirname, '../dist/web-softclinic-app/');

// our version.json will be in the dist folder
const versionFilePath = path.join(distDir, 'version.json');

let mainHash = '';
let mainBundleFile = '';

// RegExp to find main.bundle.js, even if it doesn't include a hash in it's name (dev build)
let mainBundleRegexp = /^main.?([a-z0-9]*)?(\.bundle)?.js$/;

// Bug #5562: drop console.log/.debug/.info from emitted JS so prod bundles
// can never log auth tokens / PII to the browser console. Keep warn + error.
async function stripConsoleLogsFromDist(files) {
    if (!mainHash) {
        console.log('Skipping console.log strip (dev/unhashed build).');
        return;
    }
    let terser;
    try {
        terser = require('terser');
    } catch (e) {
        console.warn('terser not available; skipping console.log strip.');
        return;
    }
    const jsFiles = files.filter(f => /\.js$/.test(f));
    let totalRemoved = 0;
    for (const file of jsFiles) {
        const filepath = path.join(distDir, file);
        try {
            const code = await readFile(filepath, 'utf8');
            const before = (code.match(/console\.log\b/g) || []).length;
            if (before === 0) continue;
            const result = await terser.minify(code, {
                compress: {
                    defaults: false,
                    pure_funcs: ['console.log', 'console.debug', 'console.info'],
                    side_effects: true,
                    unused: true,
                },
                mangle: false,
                format: { comments: false },
                sourceMap: false,
            });
            if (result.error) {
                console.warn(`  ${file}: terser failed (${result.error.message}); leaving as-is.`);
                continue;
            }
            if (typeof result.code !== 'string') continue;
            const after = (result.code.match(/console\.log\b/g) || []).length;
            await writeFile(filepath, result.code);
            totalRemoved += (before - after);
            console.log(`  ${file}: console.log ${before} -> ${after}`);
        } catch (e) {
            console.warn(`  ${file}: skipped (${e.message}).`);
        }
    }
    console.log(`Stripped ${totalRemoved} console.log call(s) from prod bundle.`);
}

// read the dist folder files and find the one we're looking for
readDir(distDir)
    .then(async files => {
        mainBundleFile = files.find(f => mainBundleRegexp.test(f));

        if (mainBundleFile) {
            let matchHash = mainBundleFile.match(mainBundleRegexp);

            // if it has a hash in it's name, mark it down
            if (matchHash.length > 1 && !!matchHash[1]) {
                mainHash = matchHash[1];
            }
        }

        console.log(`Writing version and hash to ${versionFilePath}`);

        // write current version and hash into the version.json file
        const src = `{"version": "${appVersion}", "hash": "${mainHash}"}`;
        await writeFile(versionFilePath, src);

        // main bundle file not found, dev build — nothing else to do
        if (!mainBundleFile) {
            return;
        }

        console.log(`Replacing hash in the ${mainBundleFile}`);

        // replace hash placeholder in our main.js file so the code knows it's current hash
        const mainFilepath = path.join(distDir, mainBundleFile);
        const mainFileData = await readFile(mainFilepath, 'utf8');
        const replacedFile = mainFileData.replace('{{POST_BUILD_ENTERS_HASH_HERE}}', mainHash);
        await writeFile(mainFilepath, replacedFile);

        await stripConsoleLogsFromDist(files);
    }).catch(err => {
        console.log('Error with post build:', err);
    });
