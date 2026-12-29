/* CSCA Academy — line icons (original, 24×24, stroke = currentColor).
   ICO(name) returns an inline <svg> that uses the sprite. Emoji left in older strings are swapped
   for the matching icon as they are rendered, so every module gets the same visual language. */
(function () {
  'use strict';
  const P = {
    landmark: '<path d="M3 9.500 12 4l9 5.500z"/><path d="M5.500 9.500V17M10 9.500V17M14 9.500V17M18.500 9.500V17M3.500 20h17"/>',
    link: '<path d="M14 4h6v6"/><path d="M20 4 11 13"/><path d="M18 14v5H5V6h5"/>',
    send: '<path d="M21 4 3 11.500l6.500 2.500L12 20.500z"/><path d="m21 4-11.500 10"/>',
    clip: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 13l2 2 4-4"/>',
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9v12h14V9"/><path d="M10 21v-6h4v6"/>',
    grid: '<rect x="3" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5"/>',
    textsize: '<path d="M3 19 8 6h1.5l5 13M4.8 14.5h8"/><path d="M15.5 19l2.8-7.5h1.2L22.3 19M16.5 16.4h4.8"/>',
    camera: '<path d="M3 8.5h4L8.8 5.5h6.4L17 8.5h4v11H3z"/><circle cx="12" cy="13.5" r="3.6"/>',
    crop: '<path d="M7 2.5V17h14.5"/><path d="M2.5 7H17v14.5"/>',
    rotate: '<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20.5 3.5v4.4H16"/>',
    network: '<circle cx="12" cy="5" r="2.4"/><circle cx="5" cy="18" r="2.4"/><circle cx="19" cy="18" r="2.4"/><circle cx="12" cy="13" r="2"/><path d="M12 7.4V11M10.4 14.3 7 16.6M13.6 14.3l3.4 2.3"/>',
    shuffle: '<path d="M3 6h3.5c5 0 6 12 11 12H21M3 18h3.5c1.8 0 3-1.6 4-3.6M13.4 9.4c1-2 2.200-3.400 4.100-3.400H21"/><path d="m18.500 3.500 2.500 2.500-2.500 2.500M18.500 15.500 21 18l-2.500 2.500"/>',
    pen: '<path d="m4 20 1-4.500L16.500 4l3.500 3.500L8.500 19z"/><path d="m14 6.500 3.500 3.500"/>',
    eraser: '<path d="m4 15 9-10 6.500 6L11 20H8z"/><path d="M11 20h9M8.500 10l6.500 6"/>',
    replay: '<path d="M4 12a8 8 0 1 0 2.600-5.900"/><path d="M3.500 3.500v4.400H8"/><path d="M10.500 9v6l4.500-3z"/>',
    award: '<circle cx="12" cy="9" r="5.500"/><path d="m8.500 13.500-1.700 7.500L12 18l5.200 3-1.700-7.500"/><path d="m12 6.300.9 1.800 2 .3-1.450 1.400.35 2-1.800-.95-1.800.95.35-2L9.100 8.400l2-.3z"/>',
    calc: '<rect x="5" y="2.500" width="14" height="19" rx="2"/><path d="M8 6.500h8M8.500 11h.01M12 11h.01M15.500 11h.01M8.500 14.500h.01M12 14.500h.01M15.500 14.500v3.500M8.500 18h.01M12 18h.01"/>',
    cube: '<path d="m12 2.500 8.500 4.800v9.400L12 21.500l-8.500-4.800V7.300z"/><path d="M3.500 7.300 12 12l8.500-4.700M12 12v9.500"/>',
    vector: '<path d="M4 20 19 5M12.500 4.500H19.500v7"/><path d="M4 20h9" stroke-dasharray="2 3"/>',
    convert: '<path d="M4 8h14M14.500 4.500 18 8l-3.500 3.500M20 16H6M9.500 12.500 6 16l3.500 3.500"/>',
    ruler: '<path d="m3 16 13-13 5 5L8 21z"/><path d="m7 12 2 2M10 9l2.500 2.500M13 6l2 2"/>',
    table: '<rect x="3" y="4" width="18" height="16" rx="1.500"/><path d="M3 9h18M3 14.500h18M9 4v16M15 4v16"/>',
    flameq: '<path d="M4 20V11M9.300 20V5M14.700 20v-7M20 20V8"/>',
    grip: '<path d="M4 8h16M4 16h16"/>',
    sigma: '<path d="M18 5H6.5l6 7-6 7H18"/>',
    atom: '<circle cx="12" cy="12" r="1.6"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(120 12 12)"/>',
    flask: '<path d="M9.5 3h5"/><path d="M10.5 3v6.2L5 18.6A1.6 1.6 0 0 0 6.4 21h11.2a1.6 1.6 0 0 0 1.4-2.4L13.5 9.2V3"/><path d="M7.4 15h9.2"/>',
    hanzi: '<rect x="4.5" y="7" width="15" height="8" rx="1.2"/><path d="M12 3v18"/>',
    layers: '<path d="m12 3 9 4.5-9 4.5-9-4.5z"/><path d="m3 12 9 4.5 9-4.5"/><path d="m3 16.5 9 4.5 9-4.5"/>',
    timer: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.6 2.2"/><path d="M9.5 2.5h5"/><path d="m18.5 6 1.5-1.5"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17"/><path d="M8 3v4"/><path d="M16 3v4"/><path d="M8 14h2M14 14h2M8 17.5h2"/>',
    chart: '<path d="M3.5 20.5h17"/><path d="M6 17v-5"/><path d="M10.5 17V7"/><path d="M15 17v-8"/><path d="M19.5 17V4"/>',
    trend: '<path d="M3.5 20.5h17"/><path d="m4.5 16 5-5 3.5 3 6.5-7"/><path d="M15 7h4.5v4.5"/>',
    gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/><circle cx="12" cy="12" r="6.6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><path d="M12 7.5h.01"/>',
    alert: '<path d="M12 3.5 21.5 20h-19z"/><path d="M12 10v4.5"/><path d="M12 17.3h.01"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .9-1 1.6v.6"/><path d="M12 17h.01"/>',
    notebook: '<rect x="5" y="3" width="14.5" height="18" rx="2"/><path d="M9 3v18"/><path d="M12 8h4.5M12 12h4.5"/><path d="M3.5 7h3M3.5 12h3M3.5 17h3"/>',
    bookmark: '<path d="M6.5 3.5h11v17l-5.5-3.8-5.5 3.8z"/>',
    pencil: '<path d="M4 20h4.2L19.4 8.8a2 2 0 0 0 0-2.8l-1.4-1.4a2 2 0 0 0-2.8 0L4 15.8z"/><path d="m13.5 6.5 4 4"/>',
    note: '<path d="M5 3.5h10l4 4v13H5z"/><path d="M15 3.5v4h4"/><path d="M8.5 12h7M8.5 15.5h7M8.5 8.5h3"/>',
    flag: '<path d="M5.5 21V3.5"/><path d="M5.5 4h11.5l-2.4 4.5 2.4 4.5H5.5"/>',
    check: '<path d="m4.5 12.5 5 5L20 7"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    crown: '<path d="M4 18h16M4.500 15 3 7l5 3.500L12 5l4 5.500L21 7l-1.500 8z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    chevron: '<path d="m9 5 7 7-7 7"/>',
    chevdown: '<path d="m5 9 7 7 7-7"/>',
    arrow: '<path d="M4 12h16"/><path d="m14 6 6 6-6 6"/>',
    play: '<path d="M8 5.5v13l10.5-6.5z"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    lab: '<path d="M8 3h5"/><path d="M9 3v12.5a3 3 0 0 0 3 3"/><path d="M12 3v12"/><path d="M15 9.5h5"/><path d="M16 9.5v8a2.5 2.5 0 0 1-5 0"/><path d="M4 21h16"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.2"/><circle cx="12" cy="12" r="1.4"/>',
    bolt: '<path d="M13.5 2.5 4.5 14h7l-1 7.5 9-11.5h-7z"/>',
    trophy: '<path d="M8 3.5h8V9a4 4 0 0 1-8 0z"/><path d="M8 5.5H4.5a3.5 3.5 0 0 0 3.8 4.2M16 5.5h3.5a3.5 3.5 0 0 1-3.8 4.2"/><path d="M12 13v4"/><path d="M8.5 20.5h7"/><path d="M9.5 17h5v3.5h-5z"/>',
    medal: '<circle cx="12" cy="15" r="5.5"/><path d="m8.2 10.8-3-7.3h4.5l2.3 5"/><path d="m15.8 10.8 3-7.3h-4.5L12 8.5"/><path d="m12 12.8.9 1.6 1.8.3-1.3 1.2.3 1.8-1.7-.9-1.7.9.3-1.8-1.3-1.2 1.8-.3z"/>',
    flame: '<path d="M12 21a6.5 6.5 0 0 0 6.5-6.5c0-4.3-3.4-6.6-4.6-11 0 0-4.4 2.6-4.4 7.4 0 0-1.6-.8-2-2.8C6.2 9.5 5.5 11.6 5.5 14.5A6.5 6.5 0 0 0 12 21z"/><path d="M12 21a2.8 2.8 0 0 1-2.8-2.8c0-2 2.8-4 2.8-4s2.8 2 2.8 4A2.8 2.8 0 0 1 12 21z"/>',
    download: '<path d="M12 3.5v11"/><path d="m7 10 5 5 5-5"/><path d="M4.5 20.5h15"/>',
    upload: '<path d="M12 15V4"/><path d="m7 9 5-5 5 5"/><path d="M4.5 20.5h15"/>',
    print: '<path d="M7 9V3.5h10V9"/><path d="M7 17H4.5v-6.5a1.5 1.5 0 0 1 1.5-1.5h12a1.5 1.5 0 0 1 1.5 1.5V17H17"/><path d="M7 14h10v6.5H7z"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m20 20-4.8-4.8"/>',
    menu: '<path d="M4 6.5h16M4 12h16M4 17.5h16"/>',
    logout: '<path d="M14.5 4h4.5v16h-4.5"/><path d="m9.5 8-4 4 4 4"/><path d="M5.5 12h10"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    users: '<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M15.5 5.2a3.5 3.5 0 0 1 0 6.6"/><path d="M18 14.2a6.5 6.5 0 0 1 3.5 5.8"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.6 2.7 3.9 5.7 3.9 9s-1.3 6.3-3.9 9c-2.6-2.7-3.9-5.7-3.9-9S9.4 5.7 12 3z"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.5 1.5M17.2 17.2l1.5 1.5M5.3 18.7l1.5-1.5M17.2 6.8l1.5-1.5"/>',
    bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.8 1.8H4.2z"/><path d="M10 21h4"/>',
    shield: '<path d="M12 3 19.5 6v6c0 4.8-3.2 7.8-7.5 9-4.3-1.2-7.5-4.2-7.5-9V6z"/><path d="m8.8 12 2.2 2.2 4.2-4.4"/>',
    headphones: '<path d="M4 16v-4a8 8 0 0 1 16 0v4"/><rect x="3.5" y="14.5" width="4" height="6" rx="1.2"/><rect x="16.5" y="14.5" width="4" height="6" rx="1.2"/>',
    volume: '<path d="M4 9.5h3.5L12.5 5v14l-5-4.5H4z"/><path d="M16 9a4.2 4.2 0 0 1 0 6"/><path d="M18.6 6.4a8 8 0 0 1 0 11.2"/>',
    cards: '<rect x="3.5" y="7" width="12.5" height="14" rx="1.8"/><path d="M8 3.5h10.5a2 2 0 0 1 2 2V17"/>',
    refresh: '<path d="M20 11.5A8 8 0 1 0 17.7 17"/><path d="M20 4.5v7h-7"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10.5" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
    key: '<circle cx="8" cy="15" r="4.5"/><path d="m11.2 11.8 8.8-8.8"/><path d="m17 6 2.5 2.5"/><path d="m14.5 8.5 2 2"/>',
    star: '<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>',
    spark: '<path d="M12 3c.7 4.4 2.6 6.3 7 7-4.4.7-6.3 2.6-7 7-.7-4.4-2.6-6.3-7-7 4.4-.7 6.3-2.6 7-7z"/><path d="M19 15.5c.3 1.8 1 2.6 2.8 2.8-1.8.3-2.5 1-2.8 2.8-.3-1.8-1-2.5-2.8-2.8 1.8-.2 2.5-1 2.8-2.8z"/>',
    book: '<path d="M4.5 5.5A2 2 0 0 1 6.5 3.5h13v14.5H6.5a2 2 0 0 0-2 2z"/><path d="M4.5 20a2 2 0 0 0 2 1.5h13V18"/><path d="M9 8h6.5"/>',
    cap: '<path d="M2.5 9 12 4.5 21.5 9 12 13.5z"/><path d="M6.5 11v5c1.6 1.6 3.4 2.4 5.5 2.4s3.9-.8 5.5-2.4v-5"/><path d="M21.5 9v5"/>',
    chat: '<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8 9.5h8M8 12.5h5"/>',
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.2"/><path d="M11 18.5h2"/>',
    desktop: '<rect x="2.5" y="4" width="19" height="12.5" rx="1.5"/><path d="M8.5 20.5h7M12 16.5v4"/>',
    list: '<path d="M9 6.5h11M9 12h11M9 17.5h11"/><path d="M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01"/>',
    award: '<rect x="3" y="4" width="18" height="12.5" rx="1.5"/><path d="M7 8.5h10M7 12h5.5"/><circle cx="16.5" cy="16" r="2.6"/><path d="m15 18.2-.8 3 2.3-1 2.3 1-.8-3"/>',
    file: '<path d="M6 3.5h8.5L19 8v12.5H6z"/><path d="M14.5 3.5V8H19"/>',
    pin: '<path d="M12 21s6.5-6 6.5-11a6.5 6.5 0 0 0-13 0c0 5 6.5 11 6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
    columns: '<path d="M3 9.5 12 4l9 5.5"/><path d="M5 10v8M9.6 10v8M14.4 10v8M19 10v8"/><path d="M3 20.5h18"/>',
    steps: '<path d="M3.5 20.5h5v-5h5v-5h5v-5h2"/>',
    cloud: '<path d="M7 18.5a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.4 1.5 3.8 3.8 0 0 1-.3 7.5z"/>',
    id: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2.3"/><path d="M5.8 16a3.4 3.4 0 0 1 6.4 0"/><path d="M14.5 10h4M14.5 13.5h3"/>',
    camera: '<path d="M3.5 8h4l1.6-2.5h5.8L16.5 8h4v11.5h-17z"/><circle cx="12" cy="13.5" r="3.5"/>',
    save: '<path d="M4.5 3.5h12l3 3v14h-15z"/><path d="M8 3.5v5h7v-5"/><path d="M8 20.5v-6h8v6"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    dice: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.5 8.5h.01M15.5 15.5h.01M12 12h.01M15.5 8.5h.01M8.5 15.5h.01"/>',
    bulb: '<path d="M9 17.5h6"/><path d="M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
    archive: '<rect x="3" y="4" width="18" height="4.5" rx="1"/><path d="M5 8.5V20h14V8.5"/><path d="M10 12.5h4"/>',
    filter: '<path d="M3.5 5h17l-6.5 7.5v6l-4 2v-8z"/>',
    tag: '<path d="M3.5 12V3.5H12l8.5 8.5-8.5 8.5z"/><circle cx="8" cy="8" r="1.4"/>',
    graph: '<path d="M3.5 3.5v17h17"/><path d="M6.5 16c2.5-7 5-8 7.5-3.5s4 2.5 5-3"/>',
    vector: '<path d="M4.5 19.5 18 6"/><path d="M11.5 6H18v6.5"/><path d="M4.5 19.5h7"/>',
    cube: '<path d="m12 2.8 8.5 4.8v8.8L12 21.2l-8.5-4.8V7.6z"/><path d="M12 12 20.5 7.6M12 12 3.5 7.6M12 12v9.2"/>',
    wave: '<path d="M2 12c1.7-4.7 3.3-4.7 5 0s3.3 4.7 5 0 3.3-4.7 5 0 3.3 4.7 5 0"/>',
    circuit: '<rect x="3.5" y="6" width="17" height="12" rx="1.5"/><path d="M7.5 6v-2.5M16.5 6v-2.5"/><path d="M9 12h6"/><path d="m12 9-1.5 3h3L12 15"/>',
    molecule: '<circle cx="6" cy="17" r="2.5"/><circle cx="18" cy="17" r="2.5"/><circle cx="12" cy="6.5" r="2.5"/><path d="m7.3 14.8 3.4-6M16.7 14.8l-3.4-6M8.5 17h7"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
    mail: '<rect x="3" y="5.5" width="18" height="13" rx="1.8"/><path d="m3.5 7 8.5 6 8.5-6"/>',
    megaphone: '<path d="M3.5 10v4h3l9 4.5v-13L6.5 10z"/><path d="M6.5 14v5h3v-3.5"/><path d="M19 9.5a3.5 3.5 0 0 1 0 5"/>',
    external: '<path d="M14 4h6v6"/><path d="m20 4-9 9"/><path d="M18.5 14v6.5h-15v-15H10"/>',
    route: '<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5"/>',
    brain: '<path d="M9 4.5a3 3 0 0 0-3 3 3 3 0 0 0-2 5.2A3 3 0 0 0 6.5 18 3 3 0 0 0 12 19.5V5.6A3 3 0 0 0 9 4.5z"/><path d="M15 4.5a3 3 0 0 1 3 3 3 3 0 0 1 2 5.2 3 3 0 0 1-2.5 5.3 3 3 0 0 1-5.5 1.5"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0"/><path d="M12 17.5V21"/>'
  };
  const EMOJI = {
    '⚠': 'alert', '🤖': 'spark', '⚡': 'bolt', '📘': 'book', '✅': 'check', '💡': 'bulb', '✍': 'pencil', '🔁': 'refresh', '⏳': 'timer', '🏅': 'medal',
    '🔊': 'volume', '🪜': 'steps', '⏱': 'timer', '🗓': 'calendar', '⚙': 'gear', '📖': 'book', '🔒': 'lock', '☁': 'cloud', '👤': 'user', '🎯': 'target',
    '🌙': 'moon', '🌐': 'globe', '🖨': 'print', '📄': 'file', '❓': 'help', '⚛': 'atom', '⚗': 'flask', '📱': 'phone', '🖥': 'desktop', '🔥': 'flame',
    '📍': 'pin', 'ℹ': 'info', '🏛': 'columns', '🏆': 'trophy', '🔑': 'key', '🎓': 'cap', '📌': 'pin', '🪪': 'id', '📷': 'camera', '💾': 'save', '👁': 'eye',
    '⏸': 'pause', '⬇': 'download', '📝': 'note', '🎲': 'dice', '⛶': 'expand', '✎': 'pencil', '❖': 'layers', '⚑': 'flag', '📚': 'book', '🧪': 'flask',
    '📊': 'chart', '📈': 'trend', '🔍': 'search', '🔎': 'search', '🔔': 'bell', '📢': 'megaphone', '📣': 'megaphone', '✉': 'mail', '🎧': 'headphones', '⭐': 'star',
    '✨': 'spark', '🧠': 'brain', '🃏': 'cards', '🎙': 'mic', '📤': 'upload', '📥': 'download', '🗂': 'layers', '📁': 'file', '📂': 'file', '🧭': 'route', '📅': 'calendar',
    '👋': '', '🎉': '', '💪': '', '🌸': '', '💐': '', '🌹': '', '🌷': '', '🌺': ''
  };
  const NS = 'http://www.w3.org/2000/svg';
  function sprite() {
    if (document.getElementById('meep-ico')) return;
    const d = document.createElement('div');
    d.innerHTML = '<svg id="meep-ico" xmlns="' + NS + '" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">' +
      Object.keys(P).map(k => '<symbol id="i-' + k + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + P[k] + '</symbol>').join('') + '</svg>';
    document.body.insertBefore(d.firstChild, document.body.firstChild);
  }
  function ICO(name, cls) {
    if (!P[name]) return '';
    return '<svg class="i' + (cls ? ' ' + cls : '') + '" aria-hidden="true" focusable="false"><use href="#i-' + name + '"></use></svg>';
  }
  /* emoji → icon, in text nodes as they appear (keeps event handlers: only text nodes are split) */
  const keys = Object.keys(EMOJI).sort((a, b) => b.length - a.length).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const RX = new RegExp('(' + keys.join('|') + ')\\uFE0F?\\s?', 'g');
  const SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, OPTION: 1, TITLE: 1 };
  function swapText(node) {
    const s = node.nodeValue; RX.lastIndex = 0; if (!RX.test(s)) return;
    const p = node.parentNode; if (!p || SKIP[p.nodeName] || p.closest && p.closest('svg,.m,[data-raw]')) return;
    RX.lastIndex = 0;
    const frag = document.createDocumentFragment(); let last = 0, m;
    while ((m = RX.exec(s))) {
      if (m.index > last) frag.appendChild(document.createTextNode(s.slice(last, m.index)));
      const name = EMOJI[m[1]];
      if (name) { const w = document.createElement('span'); w.className = 'ie'; w.innerHTML = ICO(name); frag.appendChild(w); if (/\s$/.test(m[0])) frag.appendChild(document.createTextNode(' ')); }
      last = m.index + m[0].length;
    }
    if (last < s.length) frag.appendChild(document.createTextNode(s.slice(last)));
    p.replaceChild(frag, node);
  }
  function scan(root) {
    if (!root) return;
    if (root.nodeType === 3) return swapText(root);
    if (root.nodeType !== 1 || SKIP[root.nodeName]) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), list = [];
    let n; while ((n = w.nextNode())) list.push(n);
    list.forEach(swapText);
  }
  function stripAttr(el) { // emoji in tooltips/placeholders: drop them
    ['title', 'placeholder', 'aria-label'].forEach(a => { const v = el.getAttribute && el.getAttribute(a); if (v) { RX.lastIndex = 0; if (RX.test(v)) el.setAttribute(a, v.replace(RX, '').trim()); } });
  }
  function start() {
    sprite();
    const root = document.getElementById('root') || document.body;
    scan(document.body);
    new MutationObserver(ms => ms.forEach(m => {
      if (m.type === 'characterData') return swapText(m.target);
      m.addedNodes.forEach(n => { scan(n); if (n.nodeType === 1) { stripAttr(n); n.querySelectorAll && n.querySelectorAll('[title],[placeholder]').forEach(stripAttr); } });
    })).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  window.ICO = ICO;
  window.ICO_NAMES = Object.keys(P);
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
