// Archive V2: the archive pieces grouped into books on a shelf.
// Click a book to open it as a spread (picture on the left, title page on
// the right, then two pieces per spread). A floating dock switches between
// V1 (the scrolling rows) and V2 (the bookshelf); the choice is remembered.
(function () {
  var root = document.documentElement;

  var books = [
    {
      title: 'The Pixel Realm',
      blurb: 'Sprites, scenes and title art from sCAPE, my pixel-art dungeon platformer.',
      color: '#1c2680', emblem: 'eyes', spine: 'spine', lean: 'left',
      pieces: [
        ['archive-01.png', 'sCAPE title art with glowing eyes in the dark'],
        ['archive-11.png', 'The Castle, a pixel-art level scene'],
        ['archive-12.png', 'Three pixel-art potions'],
        ['archive-20.png', 'Pixel-art sun creature boss fight'],
        ['archive-18.png', 'Pixel-art heart icon']
      ]
    },
    {
      title: 'Casino Nights',
      emblem: 'cherry',
      layout: 'centered',
      blurb: 'Mobile screens for a sports betting and casino app: bonuses, shop, levels and an AI helper.',
      color: '#1f4a9a', spine: 'pages',
      pieces: [
        ['archive-05.png', 'Casino lobby mobile screen with jackpots'],
        ['archive-06.png', 'Sports betting home screen'],
        ['archive-07.png', 'Palms Plus loyalty levels and shop'],
        ['archive-16.png', 'Bet Buddy AI chat screen'],
        ['archive-17.png', 'Cashback promotion and slots screen'],
        ['archive-21.png', 'Sports bonuses and promotions screen']
      ]
    },
    {
      title: 'Brands & Marks',
      emblem: 'pen',
      layout: 'centered',
      blurb: 'Logos, identities and print pieces for small studios and special occasions.',
      color: '#efe4cc', spine: 'pages',
      pieces: [
        ['archive-02.png', 'Kuttos Lab logo', 'full'],
        ['archive-04.png', 'DEMA UI brand cover'],
        ['archive-10.png', 'Valchev Electroengineering logo', 'full'],
        ['archive-19.png', 'Printed celebration card with gold lettering']
      ]
    },
    {
      title: 'The Web Pages',
      emblem: 'web',
      layout: 'centered',
      blurb: 'Landing pages and article layouts for marketing and publishing sites.',
      color: '#5472cf', spine: 'spine',
      pieces: [
        ['archive-08.png', 'MobilePro surveillance landing page'],
        ['archive-09.png', 'DEMA Marketing SEO landing page'],
        ['archive-22.png', 'TrueTalks Advisor article layout'],
        ['archive-24.png', 'Altogether Dental booking support popup']
      ]
    },
    {
      title: 'Ink & Heroes',
      emblem: 'killa',
      layout: 'centered',
      blurb: 'Hand-drawn illustrations of game and anime characters.',
      color: '#c4b273', band: '#f4f4f4', spine: 'spine', lean: 'right',
      pieces: [
        ['archive-13.png', 'Hand-drawn Escape from Tarkov Killa illustration'],
        ['archive-14.png', 'Hand-drawn Escape from Tarkov character with a knife'],
        ['archive-15.png', 'Hand-drawn Pain illustration from Naruto']
      ]
    }
  ];

  /* ---------- Dock: V1 / V2 / V3 ---------- */
  var dockButtons = document.querySelectorAll('.archive-dock-btn');

  function setView(view, save) {
    root.classList.toggle('archive-v2', view === 'v2');
    root.classList.toggle('archive-v3', view === 'v3');
    dockButtons.forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.view === view));
    });
    if (save) { try { localStorage.setItem('archiveView', view); } catch (e) {} }
  }

  dockButtons.forEach(function (b) {
    b.addEventListener('click', function () { setView(b.dataset.view, true); });
  });
  setView(root.classList.contains('archive-v2') ? 'v2' :
          root.classList.contains('archive-v3') ? 'v3' : 'v1', false);

  /* ---------- Bookcase ----------
     The bookcase from the reference illustration (uneven cubbies, plants,
     a vase, a stack of books, a cat napping on top), drawn only with
     black/white lines. Each archive scrapbook is one colourful book
     standing face-out in its own cubby, so the books are the focus.
     Click a book to open it. */
  var grid = document.getElementById('shelf-grid');
  if (!grid) return;
  grid.className = 'bookcase';

  var layout = [
    { book: 0, col: '1 / 3', row: '1' },
    { decor: 'plant', col: '3 / 4', row: '1' },
    { book: 1, col: '4 / 7', row: '1' },
    { decor: 'vase', col: '1 / 3', row: '2' },
    { book: 2, col: '3 / 5', row: '2' },
    { decor: 'cactus', col: '5 / 7', row: '2' },
    { book: 3, col: '1 / 4', row: '3' },
    { decor: 'stack', col: '4 / 5', row: '3' },
    { book: 4, col: '5 / 7', row: '3' }
  ];

  // Shared shading for every book (defined once, reused by id): a rounded
  // spine highlight, page-block shading, and a fine paper/cloth grain.
  document.body.insertAdjacentHTML('beforeend',
    '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' +
      '<linearGradient id="bk-spine" x1="0" x2="1" y1="0" y2="0">' +
        '<stop offset="0" stop-color="#000" stop-opacity="0.38"/>' +
        '<stop offset="0.12" stop-color="#000" stop-opacity="0"/>' +
        '<stop offset="0.32" stop-color="#fff" stop-opacity="0.22"/>' +
        '<stop offset="0.55" stop-color="#fff" stop-opacity="0"/>' +
        '<stop offset="0.88" stop-color="#000" stop-opacity="0.12"/>' +
        '<stop offset="1" stop-color="#000" stop-opacity="0.38"/>' +
      '</linearGradient>' +
      '<linearGradient id="bk-cover" x1="0" x2="1" y1="0" y2="0">' +
        '<stop offset="0" stop-color="#000" stop-opacity="0.3"/>' +
        '<stop offset="0.5" stop-color="#fff" stop-opacity="0.15"/>' +
        '<stop offset="1" stop-color="#000" stop-opacity="0.3"/>' +
      '</linearGradient>' +
      '<linearGradient id="bk-pages" x1="0" x2="1" y1="0" y2="0">' +
        '<stop offset="0" stop-color="#5a4630" stop-opacity="0.28"/>' +
        '<stop offset="0.2" stop-color="#5a4630" stop-opacity="0"/>' +
        '<stop offset="0.8" stop-color="#5a4630" stop-opacity="0"/>' +
        '<stop offset="1" stop-color="#5a4630" stop-opacity="0.22"/>' +
      '</linearGradient>' +
      '<linearGradient id="bk-top" x1="0" x2="0" y1="0" y2="1">' +
        '<stop offset="0" stop-color="#000" stop-opacity="0.18"/>' +
        '<stop offset="0.06" stop-color="#000" stop-opacity="0"/>' +
        '<stop offset="0.94" stop-color="#000" stop-opacity="0"/>' +
        '<stop offset="1" stop-color="#000" stop-opacity="0.22"/>' +
      '</linearGradient>' +
      '<filter id="bk-grain" x="0" y="0" width="100%" height="100%">' +
        '<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="n"/>' +
        '<feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.16 0" result="g"/>' +
        '<feComposite in="g" in2="SourceGraphic" operator="in"/>' +
      '</filter>' +
      // Engraved icons: pressed into the cover, with a dark inner edge at the
      // top-left, a light inner edge at the bottom-right and a faint light
      // rim on the cover just below the cut.
      '<filter id="bk-engrave" x="-15%" y="-15%" width="130%" height="130%">' +
        '<feColorMatrix in="SourceGraphic" type="matrix" values="0.82 0 0 0 0  0 0.82 0 0 0  0 0 0.82 0 0  0 0 0 0.6 0" result="ink"/>' +
        '<feGaussianBlur in="SourceAlpha" stdDeviation="0.7" result="blur"/>' +
        '<feOffset in="blur" dx="1.4" dy="1.4" result="down"/>' +
        '<feComposite in="SourceAlpha" in2="down" operator="out" result="topEdge"/>' +
        '<feFlood flood-color="#000" flood-opacity="0.6"/>' +
        '<feComposite in2="topEdge" operator="in" result="shade"/>' +
        '<feOffset in="blur" dx="-1.2" dy="-1.2" result="up"/>' +
        '<feComposite in="SourceAlpha" in2="up" operator="out" result="bottomEdge"/>' +
        '<feFlood flood-color="#fff" flood-opacity="0.35"/>' +
        '<feComposite in2="bottomEdge" operator="in" result="light"/>' +
        '<feOffset in="SourceAlpha" dx="0.9" dy="0.9" result="rimShift"/>' +
        '<feComposite in="rimShift" in2="SourceAlpha" operator="out" result="rimArea"/>' +
        '<feFlood flood-color="#fff" flood-opacity="0.3"/>' +
        '<feComposite in2="rimArea" operator="in" result="rim"/>' +
        '<feMerge><feMergeNode in="rim"/><feMergeNode in="ink"/><feMergeNode in="shade"/><feMergeNode in="light"/></feMerge>' +
      '</filter>' +
    '</defs></svg>');

  // Muted, flat-but-shaded books. Two kinds:
  //  - 'spine' / 'framed': the spine faces out, rounded with a soft
  //    highlight, gold bands top and bottom ('framed' adds an inset frame)
  //  - 'pages': the book stands page-edge out -- shaded cream page block
  //    with fine page lines between the two thin covers
  // The sCAPE eyes, cut straight from the sCAPE cover (img/scape-eyes.png).
  function pixelEyes() {
    return '<image href="img/scape-eyes.png" x="17" y="72" width="46" height="29.3" style="image-rendering: pixelated"/>';
  }

  // Pixel-art cherries (slot-machine style) for the Casino Nights spine.
  function cherries() {
    var rows = [
      '..DDD..DDD..',
      '..DLLDDLLD..',
      '...DDDDDD...',
      '.....DD.....',
      '.....D.D....',
      '....D...D...',
      '...D....D...',
      '.RRRR...D...',
      'RrrrrR.RRRR.',
      'RhrrrRRrrrrR',
      'RhrrrRRhrrrR',
      'RrrrrRRhrrrR',
      '.RRRR.RrrrrR',
      '.......RRRR.'
    ];
    var fill = { D: '#0a8a22', L: '#5fd07a', R: '#9b1424', r: '#d64f48', h: '#e8928c' };
    var px = 3.2, x0 = 20.8, y0 = 64, out = '';
    rows.forEach(function (row, r) {
      row.split('').forEach(function (ch, c) {
        if (fill[ch]) {
          out += '<rect x="' + (x0 + c * px) + '" y="' + (y0 + r * px) +
                 '" width="' + px + '" height="' + px + '" fill="' + fill[ch] + '"/>';
        }
      });
    });
    return '<g shape-rendering="crispEdges">' + out + '</g>';
  }

  // Pixel-art browser window (websites) for the third book.
  function browserIcon() {
    var rows = [
      '.KKKKKKKKKK.',
      'KkrkykgkkkkK',
      'KKKKKKKKKKKK',
      'KWWWWWWWWWSK',
      'KWBBBWLLLWSK',
      'KWBbBWWWWWSK',
      'KWWWWWLLWWSK',
      'KWLLLLLLWWSK',
      'KWWWWWWWWWSK',
      'KSSSSSSSSSSK',
      '.KKKKKKKKKK.'
    ];
    // same pixel look as the eyes and cherries: dark outline, rounded
    // corners and a soft blue shade along the bottom-right
    var fill = { K: '#1d1a2b', k: '#3b3652', W: '#d6d4d0', S: '#b5b2ad',
                 B: '#6f9cf3', b: '#a9c4fa', L: '#c9cfdc',
                 r: '#e3333d', y: '#f5c53b', g: '#4fae4a' };
    var px = 3.2, x0 = 20.8, y0 = 68, out = '';
    rows.forEach(function (row, r) {
      row.split('').forEach(function (ch, c) {
        if (fill[ch]) {
          out += '<rect x="' + (x0 + c * px) + '" y="' + (y0 + r * px) +
                 '" width="' + px + '" height="' + px + '" fill="' + fill[ch] + '"/>';
        }
      });
    });
    return '<g shape-rendering="crispEdges">' + out + '</g>';
  }

  // The two red Kuttos leaves, pixelated, for Brands & Marks: dark outline
  // and a light highlight like the eyes and cherries.
  function penNib() {
    var rows = [
      '..........KKK.',
      '........KKrrrK',
      '.......KrrrrrK',
      '......KhrrrrrK',
      '......KhrrrrK.',
      'KKK..KhrrrrrK.',
      'KrrK.KhrrrrK..',
      'KhrrKKhrrrrK..',
      'KhrrrKKrrrK...',
      '.KhrrKKrrrK...',
      '.KrrrKKrrK....',
      '..KrrK.KrK....',
      '...KK..KK.....'
    ];
    var fill = { K: '#b8322f', r: '#ff5c5a', h: '#ff9a94' };
    var px = 2.8, x0 = 20.4, y0 = 66, out = '';
    rows.forEach(function (row, r) {
      row.split('').forEach(function (ch, c) {
        if (fill[ch]) {
          out += '<rect x="' + (x0 + c * px) + '" y="' + (y0 + r * px) +
                 '" width="' + px + '" height="' + px + '" fill="' + fill[ch] + '"/>';
        }
      });
    });
    return '<g shape-rendering="crispEdges">' + out + '</g>';
  }

  // Killa's helmet (Escape from Tarkov), pixelated, for Ink & Heroes: dark
  // helmet with white stripes over the top and a face shield with an eye slit.
  function killaHelmet() {
    var rows = [
      '...KKKKKK...',
      '..KhWdWdWdK.',
      '.KhdWdWdWddK',
      '.KhdWdWdWddK',
      'KhdddddddddK',
      'KVVVVVVVVVVK',
      'KVssEssEssVK',
      'KVVVVVVVVVVK',
      'KvvVVVVVVVVK',
      'KdvVVVVVVVdK',
      '.KdVVVVVVdK.',
      '..KKKKKKKK..'
    ];
    var fill = { K: '#121214', d: '#3c3c41', h: '#6a6a72', W: '#f4f4f4',
                 V: '#26262b', v: '#4a4a52', s: '#c98b6b', E: '#111111' };
    var px = 3.2, x0 = 20.8, y0 = 66, out = '';
    rows.forEach(function (row, r) {
      row.split('').forEach(function (ch, c) {
        if (fill[ch]) {
          out += '<rect x="' + (x0 + c * px) + '" y="' + (y0 + r * px) +
                 '" width="' + px + '" height="' + px + '" fill="' + fill[ch] + '"/>';
        }
      });
    });
    return '<g shape-rendering="crispEdges">' + out + '</g>';
  }

  function emblemSvg(emblem) {
    var art = emblem === 'eyes' ? pixelEyes() : emblem === 'cherry' ? cherries() :
           emblem === 'web' ? browserIcon() :
           emblem === 'pen' ? penNib() :
           emblem === 'killa' ? killaHelmet() : '';
    return art ? '<g filter="url(#bk-engrave)">' + art + '</g>' : '';
  }

  function standingBook(style, emblem) {
    var svg;
    if (style === 'pages') {
      var pageLines = [16, 19, 23, 27, 30, 34, 38, 41, 45, 49, 52, 56, 60, 63].map(function (x, k) {
        var top = 12 + (k % 3) * 4, bottom = 164 - (k % 4) * 6;
        return '<line x1="' + x + '" y1="' + top + '" x2="' + x + '" y2="' + bottom + '"/>';
      }).join('');
      svg = '<rect class="s-pages" x="12" y="8" width="56" height="160" rx="3"/>' +
            '<g class="s-page-lines">' + pageLines + '</g>' +
            emblemSvg(emblem) +
            '<rect x="12" y="8" width="56" height="160" fill="url(#bk-pages)"/>' +
            '<rect x="12" y="8" width="56" height="160" fill="url(#bk-top)"/>' +
            '<rect class="s-body" x="4" y="2" width="8" height="168" rx="4"/>' +
            '<rect class="s-body" x="68" y="2" width="8" height="168" rx="4"/>' +
            '<rect x="4" y="2" width="8" height="168" rx="4" fill="url(#bk-cover)"/>' +
            '<rect x="68" y="2" width="8" height="168" rx="4" fill="url(#bk-cover)"/>';
    } else {
      var bands = style === 'framed'
        ? [20, 26, 146, 152]
        : [18, 25, 32, 134, 141, 148];
      svg = '<rect class="s-body" x="4" y="4" width="72" height="164" rx="12"/>' +
            bands.map(function (y) {
              return '<rect class="s-band" x="4" y="' + y + '" width="72" height="3.5"/>';
            }).join('') +
            (style === 'framed' ? '<rect class="s-frame" x="16" y="40" width="48" height="96" rx="6"/>' : '') +
            emblemSvg(emblem) +
            '<rect x="4" y="4" width="72" height="164" rx="12" fill="url(#bk-spine)"/>' +
            '<rect x="4" y="4" width="72" height="164" rx="12" fill="url(#bk-top)"/>' +
            '<rect x="4" y="4" width="72" height="164" rx="12" fill="#000" filter="url(#bk-grain)"/>';
    }
    return '<svg class="book-stand" viewBox="0 0 80 172" aria-hidden="true">' + svg + '</svg>';
  }

  var decor = {
    plant:
      '<svg viewBox="0 0 100 120" aria-hidden="true">' +
        '<ellipse cx="34" cy="48" rx="9" ry="22" transform="rotate(-35 34 48)"/>' +
        '<ellipse cx="66" cy="46" rx="9" ry="22" transform="rotate(35 66 46)"/>' +
        '<ellipse cx="50" cy="36" rx="9" ry="26"/>' +
        '<ellipse cx="22" cy="80" rx="7" ry="16" transform="rotate(-70 22 80)"/>' +
        '<ellipse cx="80" cy="82" rx="7" ry="16" transform="rotate(70 80 82)"/>' +
        '<path d="M28 76 H72 L66 116 H34 Z"/>' +
        '<rect x="24" y="70" width="52" height="10" rx="2"/>' +
      '</svg>',
    vase:
      '<svg viewBox="0 0 160 120" aria-hidden="true">' +
        '<circle cx="38" cy="30" r="9"/><circle cx="54" cy="22" r="8"/><circle cx="62" cy="38" r="8"/>' +
        '<path d="M40 40 L46 76 M54 30 L50 76 M60 46 L54 76"/>' +
        '<path d="M40 116 Q30 96 40 84 L42 74 H58 L60 84 Q70 96 60 116 Z"/>' +
        '<ellipse cx="118" cy="66" rx="8" ry="18" transform="rotate(-20 118 66)"/>' +
        '<ellipse cx="134" cy="70" rx="8" ry="16" transform="rotate(25 134 70)"/>' +
        '<path d="M104 86 H146 L140 116 H110 Z"/>' +
      '</svg>',
    cactus:
      '<svg viewBox="0 0 160 120" aria-hidden="true">' +
        '<rect x="10" y="104" width="80" height="12" rx="2"/>' +
        '<rect x="18" y="92" width="66" height="12" rx="2"/>' +
        '<rect x="24" y="80" width="58" height="12" rx="2"/>' +
        '<path d="M112 88 V44 a10 10 0 0 1 20 0 V88 M112 70 H104 a6 6 0 0 1 -6 -6 V56 a5 5 0 0 1 10 0 V62 H112 M132 64 H140 V52 a5 5 0 0 1 10 0 V64 a6 6 0 0 1 -6 6 H132"/>' +
        '<path d="M100 88 H144 L138 116 H106 Z"/>' +
      '</svg>',
    stack:
      '<svg viewBox="0 0 100 120" aria-hidden="true">' +
        '<rect x="10" y="102" width="80" height="14" rx="2"/>' +
        '<rect x="16" y="88" width="70" height="14" rx="2"/>' +
        '<rect x="8" y="76" width="78" height="12" rx="2"/>' +
        '<rect x="18" y="64" width="66" height="12" rx="2"/>' +
        '<path d="M44 64 V50 a6 6 0 0 1 12 0 V64"/>' +
      '</svg>'
  };

  var framed = { src: 'img/photo-02.jpg', alt: 'Traditional mountain village at dusk, Bulgaria' };

  layout.forEach(function (cell) {
    var el;
    if (cell.book == null) {
      el = document.createElement('div');
      el.className = 'cubby cubby--decor';
      el.setAttribute('aria-hidden', 'true');
      el.innerHTML = decor[cell.decor];
    } else {
      var book = books[cell.book];
      el = document.createElement('button');
      el.type = 'button';
      el.className = 'cubby cubby--book' + (book.lean ? ' cubby--lean-' + book.lean : '');
      el.style.setProperty('--book', book.color);
      if (book.band) el.style.setProperty('--band', book.band);
      el.setAttribute('aria-label', 'Open ' + book.title + ', ' + book.pieces.length + ' pieces');
      el.innerHTML = standingBook(book.spine, book.emblem);
      (function (i, opener) {
        opener.addEventListener('click', function () { open(i, opener); });
      })(cell.book, el);
    }
    el.style.gridColumn = cell.col;
    el.style.gridRow = cell.row;
    grid.appendChild(el);
  });

  // Next to the sCAPE book: a framed photo (opens a small preview with a
  // link to the Photography page) and two line-art woven spheres.
  var nook = document.createElement('div');
  nook.className = 'shelf-nook';
  nook.style.gridColumn = '1 / 3';
  nook.style.gridRow = '1';
  nook.innerHTML =
    '<svg class="shelf-spheres" viewBox="0 0 130 80" aria-hidden="true">' +
      '<circle cx="88" cy="42" r="36"/>' +
      '<ellipse cx="88" cy="42" rx="14" ry="36"/>' +
      '<ellipse cx="88" cy="42" rx="36" ry="13"/>' +
      '<ellipse cx="88" cy="42" rx="30" ry="36" transform="rotate(45 88 42)"/>' +
      '<ellipse cx="88" cy="42" rx="30" ry="36" transform="rotate(-45 88 42)"/>' +
      '<circle cx="28" cy="56" r="22"/>' +
      '<ellipse cx="28" cy="56" rx="9" ry="22"/>' +
      '<ellipse cx="28" cy="56" rx="22" ry="8"/>' +
      '<ellipse cx="28" cy="56" rx="18" ry="22" transform="rotate(45 28 56)"/>' +
    '</svg>' +
    '<button type="button" class="shelf-frame" aria-label="View photo: ' + framed.alt + '">' +
      '<img src="' + framed.src + '" alt="">' +
    '</button>';
  grid.appendChild(nook);

  // The AK-47 | Dreamer skin, standing upright on the floor beside the bookcase
  grid.insertAdjacentHTML('beforeend',
    '<div class="bookcase-ak" tabindex="0" aria-describedby="ak-tip">' +
      '<img src="img/ak-dreamer.png" alt="AK-47 | Dreamer weapon skin">' +
      '<span class="ak-tip" id="ak-tip" role="tooltip">' +
        '<strong>AK-47 | Dreamer</strong>' +
        '<span>A pastel weapon skin I designed for CS:GO.</span>' +
      '</span>' +
    '</div>');

  // A soft contact shadow where the bookcase stands on the floor
  grid.insertAdjacentHTML('beforeend',
    '<span class="bookcase-shadow" aria-hidden="true"></span>');

  // Cat napping on top, and a trailing plant on the top-left corner
  grid.insertAdjacentHTML('beforeend',
    '<svg class="bookcase-cat" viewBox="0 0 200 70" aria-hidden="true">' +
      '<path d="M20 66 Q18 30 60 26 L66 8 L78 24 Q120 18 160 34 Q192 44 186 66 Z"/>' +
      '<path d="M60 26 L54 6 L70 22"/>' +
      '<path d="M186 60 Q200 68 196 46"/>' +
      '<path d="M40 50 Q48 54 56 50"/>' +
    '</svg>' +
    '<svg class="bookcase-plant" viewBox="0 0 80 150" aria-hidden="true">' +
      '<ellipse cx="26" cy="20" rx="8" ry="16" transform="rotate(-30 26 20)"/>' +
      '<ellipse cx="54" cy="18" rx="8" ry="16" transform="rotate(30 54 18)"/>' +
      '<ellipse cx="14" cy="66" rx="6" ry="11" transform="rotate(20 14 66)"/>' +
      '<ellipse cx="10" cy="90" rx="6" ry="11" transform="rotate(-15 10 90)"/>' +
      '<ellipse cx="14" cy="114" rx="6" ry="11" transform="rotate(20 14 114)"/>' +
      '<ellipse cx="9" cy="138" rx="6" ry="11" transform="rotate(-10 9 138)"/>' +
      '<path d="M22 58 Q8 90 12 140"/>' +
      '<path d="M18 34 H62 L56 58 H24 Z"/>' +
    '</svg>');

  /* ---------- Open book viewer ---------- */
  var viewer = document.createElement('div');
  viewer.className = 'book-viewer';
  viewer.hidden = true;
  viewer.setAttribute('role', 'dialog');
  viewer.setAttribute('aria-modal', 'true');
  viewer.innerHTML =
    '<span class="book-viewer-count" aria-live="polite"></span>' +
    '<button type="button" class="book-viewer-close" aria-label="Close book"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>' +
    '<button type="button" class="book-viewer-nav book-viewer-prev" aria-label="Previous pages"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
    '<div class="book-spread"></div>' +
    '<button type="button" class="book-viewer-nav book-viewer-next" aria-label="Next pages"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
  document.body.appendChild(viewer);

  var spread = viewer.querySelector('.book-spread');
  var counter = viewer.querySelector('.book-viewer-count');
  var prevBtn = viewer.querySelector('.book-viewer-prev');
  var nextBtn = viewer.querySelector('.book-viewer-next');
  var closeBtn = viewer.querySelector('.book-viewer-close');
  var narrow = window.matchMedia('(max-width: 720px)');

  var current = null; // { book, pages, index, opener }

  function titlePage(book) {
    var page = document.createElement('div');
    page.className = 'book-page book-page--title';
    page.innerHTML =
      '<span class="book-page-ornament">&#10022; From the archive &#10022;</span>' +
      '<h2 class="book-page-heading"></h2>' +
      '<span class="book-page-by">by Ivona Shishmanova</span>' +
      '<p class="book-page-blurb"></p>' +
      '<span class="book-page-meta">' + book.pieces.length + ' pieces</span>';
    page.querySelector('.book-page-heading').textContent = book.title;
    page.querySelector('.book-page-blurb').textContent = book.blurb;
    return page;
  }

  // Each picture fills a whole page; two pages sit side by side like an
  // open photo book, joined at the spine.
  function imagePage(piece) {
    var page = document.createElement('figure');
    page.className = 'book-page book-page--photo' + (piece[2] === 'full' ? ' is-full' : '');
    var img = document.createElement('img');
    img.src = 'img/' + piece[0];
    img.alt = piece[1];
    page.appendChild(img);
    return page;
  }

  function buildPages(book) {
    var images = book.pieces.map(imagePage);
    // Pictures only, no title or text: in pairs on wide screens, one at a
    // time on narrow ones.
    return images;
  }

  function perView() { return narrow.matches ? 1 : 2; }

  function render() {
    var n = perView();
    var total = Math.ceil(current.pages.length / n);
    spread.innerHTML = '';
    spread.classList.toggle('is-single', n === 1);
    for (var k = 0; k < n; k++) {
      var page = current.pages[current.index * n + k];
      if (page) spread.appendChild(page);
      else {
        var blank = document.createElement('div');
        blank.className = 'book-page book-page--blank';
        spread.appendChild(blank);
      }
    }
    counter.textContent = (current.index + 1) + ' / ' + total;
    prevBtn.disabled = current.index === 0;
    nextBtn.disabled = current.index >= total - 1;
  }

  function open(i, opener) {
    var book = books[i];
    current = { book: book, pages: buildPages(book), index: 0, opener: opener };
    viewer.style.setProperty('--book', book.color);
    // UI books: white pages with each screen centred; art books fill the page
    spread.classList.toggle('is-centered', book.layout === 'centered');
    viewer.setAttribute('aria-label', book.title);
    viewer.hidden = false;
    root.classList.add('lightbox-open');
    render();
    closeBtn.focus();
  }

  function close() {
    viewer.hidden = true;
    root.classList.remove('lightbox-open');
    if (current && current.opener) current.opener.focus({ preventScroll: true });
    current = null;
  }

  function go(delta) {
    if (!current) return;
    var total = Math.ceil(current.pages.length / perView());
    var next = Math.max(0, Math.min(total - 1, current.index + delta));
    if (next !== current.index) { current.index = next; render(); }
  }

  prevBtn.addEventListener('click', function () { go(-1); });
  nextBtn.addEventListener('click', function () { go(1); });
  closeBtn.addEventListener('click', close);
  viewer.addEventListener('click', function (e) {
    if (e.target === viewer) close(); // click on the backdrop
  });

  document.addEventListener('keydown', function (e) {
    if (viewer.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') go(-1);
    else if (e.key === 'ArrowRight') go(1);
  });

  // Rebuild pages if the screen crosses the one-page/two-page width.
  narrow.addEventListener('change', function () {
    if (!current) return;
    current.pages = buildPages(current.book);
    current.index = 0;
    render();
  });

  // Small photo preview for the framed photo on the shelf
  var pop = document.createElement('div');
  pop.className = 'photo-pop';
  pop.hidden = true;
  pop.setAttribute('role', 'dialog');
  pop.setAttribute('aria-modal', 'true');
  pop.setAttribute('aria-label', 'Photo');
  pop.innerHTML =
    '<figure class="photo-pop-card">' +
      '<button type="button" class="photo-pop-close" aria-label="Close">&times;</button>' +
      '<img src="' + framed.src + '" alt="' + framed.alt + '">' +
      '<figcaption>' +
        '<span>' + framed.alt + '</span>' +
        '<a href="photography.html">See all photography &rarr;</a>' +
      '</figcaption>' +
    '</figure>';
  document.body.appendChild(pop);

  var frameBtn = nook.querySelector('.shelf-frame');
  function openPop() {
    pop.hidden = false;
    document.documentElement.classList.add('lightbox-open');
    pop.querySelector('.photo-pop-close').focus();
  }
  function closePop() {
    pop.hidden = true;
    document.documentElement.classList.remove('lightbox-open');
    frameBtn.focus();
  }
  frameBtn.addEventListener('click', openPop);
  pop.querySelector('.photo-pop-close').addEventListener('click', closePop);
  pop.addEventListener('click', function (e) { if (e.target === pop) closePop(); });
  document.addEventListener('keydown', function (e) {
    if (!pop.hidden && e.key === 'Escape') closePop();
  });

  /* ---------- V3: one wall shelf with the books, above the V1 images ---------- */
  var wall = document.getElementById('wall-shelf');
  if (wall) {
    var heights = ['100%', '88%', '94%', '84%', '92%'];
    books.forEach(function (book, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'wall-book';
      b.style.setProperty('--book', book.color);
      b.style.height = heights[i % heights.length];
      if (book.band) b.style.setProperty('--band', book.band);
      b.setAttribute('aria-label', 'Open ' + book.title + ', ' + book.pieces.length + ' pieces');
      b.innerHTML = standingBook(book.spine === 'pages' ? 'spine' : book.spine, book.emblem);
      b.addEventListener('click', function () { open(i, b); });
      wall.appendChild(b);
    });
  }
})();
