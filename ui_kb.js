export function initCustomKeyboard(onSubmit) {
  const kbEl = document.getElementById('custom-kb');
  const disp = document.getElementById('chat-input-display');
  let text = '', lang = 'ru', chatMode = 'local';
  const rowsRU = [
    ['й','ц','у','к','е','н','г','ш','щ','з','х'],
    ['ф','ы','в','а','п','р','о','л','д','ж','э'],
    ['я','ч','с','м','и','т','ь','б','ю','⌫']
  ];
  const rowsEN = [
    ['q','w','e','r','t','y','u','i','o','p','/'],
    ['a','s','d','f','g','h','j','k','l','0','1'],
    ['z','x','c','v','b','n','m','2','5','⌫']
  ];
  function updateDisp() { disp.textContent = text || 'Введите сообщение...'; }
  function render() {
    kbEl.innerHTML = '';
    const rows = lang === 'ru' ? rowsRU : rowsEN;
    rows.forEach(r => {
      const rowDiv = document.createElement('div'); rowDiv.className = 'kb-row';
      r.forEach(ch => {
        const b = document.createElement('button'); b.className = 'kb-key'; b.textContent = ch;
        b.onclick = () => {
          if (ch === '⌫') text = text.slice(0, -1);
          else if (text.length < 75) text += ch;
          updateDisp();
        };
        rowDiv.appendChild(b);
      });
      kbEl.appendChild(rowDiv);
    });
    const bot = document.createElement('div'); bot.className = 'kb-row';
    const bLang = document.createElement('button'); bLang.className = 'kb-key wide'; bLang.textContent = lang === 'ru' ? 'EN / 123' : 'RU';
    bLang.onclick = () => { lang = lang === 'ru' ? 'en' : 'ru'; render(); };
    const bSlash = document.createElement('button'); bSlash.className = 'kb-key wide'; bSlash.textContent = '/команда';
    bSlash.onclick = () => { lang = 'en'; text = '/'; updateDisp(); render(); };
    const bSpace = document.createElement('button'); bSpace.className = 'kb-key space'; bSpace.textContent = 'ПРОБЕЛ';
    bSpace.onclick = () => { if (text.length < 75) text += ' '; updateDisp(); };
    bot.append(bLang, bSlash, bSpace); kbEl.appendChild(bot);
  }
  document.getElementById('cmode-local').onclick = e => {
    chatMode = 'local'; e.target.classList.add('active');
    document.getElementById('cmode-global').classList.remove('active');
  };
  document.getElementById('cmode-global').onclick = e => {
    chatMode = 'global'; e.target.classList.add('active');
    document.getElementById('cmode-local').classList.remove('active');
  };
  document.getElementById('chat-send').onclick = () => {
    if (!text.trim()) return;
    onSubmit(text.trim(), chatMode);
    text = ''; updateDisp();
  };
  document.getElementById('chat-close').onclick = () => {
    document.getElementById('chat-drawer').style.display = 'none';
  };
  render();
}
