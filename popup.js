const $ = id => document.getElementById(id);
const out = $('result');

function cleanServer(raw) {
  let s = raw.trim();
  if (!s) throw new Error('Enter the server URL from your provider.');
  if (!/^https?:\/\//i.test(s)) s = 'http://' + s;           // most common mistake: missing http://
  let u;
  try { u = new URL(s); } catch { throw new Error('That server URL is not valid.'); }
  return u.origin;                                            // drop paths like /get.php or trailing slashes
}

function copyBtn(text) {
  const b = document.createElement('button');
  b.className = 'ghost'; b.textContent = 'Copy';
  b.onclick = () => navigator.clipboard.writeText(text).then(() => { b.textContent = 'Copied'; setTimeout(() => b.textContent = 'Copy', 1200); });
  return b;
}

$('build').addEventListener('click', () => {
  out.hidden = false; out.innerHTML = '';
  try {
    const server = cleanServer($('server').value);
    const user = $('user').value.trim(), pass = $('pass').value.trim();
    if (!user || !pass) throw new Error('Enter both the username and the password.');
    const notes = [];
    if (/\s/.test($('user').value + $('pass').value)) notes.push('Spaces were removed from the start or end of your details.');
    if (/[A-Z]/.test(user + pass)) notes.push('Your details contain capital letters: they are case-sensitive.');
    const q = `username=${encodeURIComponent(user)}&password=${encodeURIComponent(pass)}`;
    const links = [
      ['M3U playlist URL', `${server}/get.php?${q}&type=${$('type').value}&output=${$('output').value}`],
      ['EPG (TV guide) URL', `${server}/xmltv.php?${q}`],
      ['Xtream Codes login', `Server: ${server}\nUsername: ${user}\nPassword: ${pass}`]
    ];
    links.forEach(([title, val]) => {
      const d = document.createElement('div');
      d.innerHTML = `<strong>${title}</strong><pre style="white-space:pre-wrap;margin:4px 0"></pre>`;
      d.querySelector('pre').textContent = val;
      d.appendChild(copyBtn(val));
      out.appendChild(d);
    });
    if (notes.length) { const p = document.createElement('p'); p.className = 'muted'; p.textContent = notes.join(' '); out.appendChild(p); }
  } catch (e) {
    out.innerHTML = `<span class="err"></span>`; out.firstChild.textContent = e.message;
  }
});
