(() => {
  const scene = document.getElementById('knowledge-scene');
  const buttons = [...scene.querySelectorAll('[data-knowledge-node]')];
  const connections = document.getElementById('connections');
  const svg = 'http://www.w3.org/2000/svg';
  const anchors = {
    practice: [300, 49],
    reflection: [483, 220],
    field: [117, 220],
    principles: [300, 391],
  };

  // Each edge joins two named roles. Fan its curves apart in the middle,
  // keeping both ends aligned with the HTML controls at every aspect ratio.
  function connect(a, b, bend, spread) {
    const [x, y] = anchors[a];
    const [u, v] = anchors[b];
    const bundle = document.createElementNS(svg, 'g');
    for (let i = -5; i <= 5; i++) {
      const t = bend + i * spread;
      const dx = (v - y) * t;
      const dy = (x - u) * t;
      const path = document.createElementNS(svg, 'path');
      path.setAttribute('d', [
        'M', x, y, 'C', x + (u - x) * .35 + dx, y + (v - y) * .35 + dy,
        x + (u - x) * .65 + dx, y + (v - y) * .65 + dy, u, v,
      ].join(' '));
      bundle.append(path);
    }
    connections.append(bundle);
    return { a, b, bundle };
  }
  const links = [
    connect('practice', 'reflection', .28, .038),
    connect('reflection', 'principles', .28, .038),
    connect('principles', 'field', .28, .038),
    connect('field', 'practice', .28, .038),
    connect('practice', 'principles', .15, .048),
    connect('field', 'reflection', -.12, .043),
  ];
  function selectNode(selected) {
    const node = selected.dataset.knowledgeNode;
    for (const button of buttons) {
      const on = button === selected;
      button.setAttribute('aria-pressed', String(on));
      document.getElementById(button.getAttribute('aria-controls')).hidden = !on;
    }
    for (const { a, b, bundle } of links) {
      bundle.classList.toggle('linked', a === node || b === node);
    }
  }
  for (const button of buttons) {
    const [x, y] = anchors[button.dataset.knowledgeNode];
    button.style.setProperty('--x', x / 600 * 100 + '%');
    button.style.setProperty('--y', y / 440 * 100 + '%');
    button.addEventListener('click', () => selectNode(button));
  }
  selectNode(buttons[0]);
  scene.parentElement.classList.add('active');
  scene.hidden = false;

  const note = document.querySelector('.shortcut');
  const picker = note.querySelector('.switch');
  const choices = picker.querySelectorAll('button');
  for (const choice of choices) {
    choice.addEventListener('click', () => {
      note.dataset.mode = choice.dataset.mode;
      for (const other of choices) {
        other.setAttribute('aria-pressed', String(other === choice));
        document.getElementById(other.dataset.mode).hidden = other !== choice;
      }
    });
  }
  picker.hidden = false;
})();
