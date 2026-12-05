// Prepares the Python that ships inside the installer, so users do not need to install Python or Pillow.
//   node tools/fetch-python.js win      (Windows x64)
//   node tools/fetch-python.js linux    (Linux x64)
// Output: build/python-runtime/ (python.exe on Windows, bin/python3 on Linux), with Pillow installed.
// The folder is not committed; run this before any "dist" build. It is re-used if already prepared.
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const root = path.join(__dirname, '..');
const out = path.join(root, 'build', 'python-runtime');
const cache = path.join(root, 'build', 'python-cache');
const target = process.argv[2] || (process.platform === 'win32' ? 'win' : 'linux');

const PY_WIN = 'https://www.python.org/ftp/python/3.12.8/python-3.12.8-embed-amd64.zip';
const PIP_WIN = 'https://bootstrap.pypa.io/get-pip.py';
const PY_LINUX = 'https://github.com/astral-sh/python-build-standalone/releases/download/20261201/cpython-3.12.16+20261201-x86_64-unknown-linux-gnu-install_only.tar.gz';

const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { stdio: 'inherit', windowsHide: true });
  if (r.status !== 0) throw new Error(cmd + ' ' + args.join(' ') + ' failed (exit ' + r.status + ')');
};
const download = async (url, file) => {
  if (fs.existsSync(file)) return file;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  console.log('Downloading ' + url);
  const res = await fetch(url);
  if (!res.ok) throw new Error('Download failed: ' + res.status + ' ' + url);
  fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  return file;
};

(async () => {
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });

  if (target === 'win') {
    const zip = await download(PY_WIN, path.join(cache, 'python-embed-win64.zip'));
    // Windows 10+ ships bsdtar, which reads zip files. Use its full path: Git's GNU tar on PATH reads "C:" as a host name.
    const bsdtar = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe');
    run(bsdtar, ['-xf', zip, '-C', out]);
    // Embedded Python ignores site-packages unless the ._pth file lists it, and it does not add the script's
    // folder to the search path. In the installed app this runtime sits in resources\python and the helper's
    // files are in resources\webapp, so that folder is listed too (paths are relative to python.exe).
    const pth = fs.readdirSync(out).find(f => /^python\d+\._pth$/.test(f));
    if (!pth) throw new Error('python._pth not found in the embedded Python');
    const pthFile = path.join(out, pth);
    const ver = pth.match(/^python(\d+)\._pth$/)[1];
    fs.writeFileSync(pthFile, `python${ver}.zip\n.\n..\\webapp\nLib\\site-packages\nimport site\n`);
    fs.mkdirSync(path.join(out, 'Lib', 'site-packages'), { recursive: true });
    const py = path.join(out, 'python.exe');
    const pip = await download(PIP_WIN, path.join(cache, 'get-pip.py'));
    run(py, [pip, '--no-warn-script-location']);
    run(py, ['-m', 'pip', 'install', '--no-warn-script-location', 'pillow']);
    run(py, ['-c', 'import PIL, sys; print("Pillow", PIL.__version__, "on", sys.version.split()[0])']);
  } else if (target === 'linux') {
    const tgz = await download(PY_LINUX, path.join(cache, 'python-standalone-linux.tar.gz'));
    run('tar', ['-xzf', tgz, '-C', out, '--strip-components=1']);   // python/ folder contents straight into out
    const py = path.join(out, 'bin', 'python3');
    run(py, ['-m', 'pip', 'install', '--no-warn-script-location', 'pillow']);
    run(py, ['-c', 'import PIL, sys; print("Pillow", PIL.__version__, "on", sys.version.split()[0])']);
  } else {
    throw new Error('Unknown target "' + target + '". Use win or linux (macOS is handled separately).');
  }
  console.log('Bundled Python ready in ' + out);
})().catch(e => { console.error(e.message); process.exit(1); });
