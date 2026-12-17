// Procedural studio-style product illustrations. Transparent background so the same
// artwork is used for catalogue cards, product pages and the room visualiser.

export const ART_DIMS: Record<string, { w: number; h: number }> = {
  pendant: { w: 300, h: 420 },
  chandelier: { w: 420, h: 420 },
  "floor-lamp": { w: 200, h: 520 },
  "table-lamp": { w: 260, h: 400 },
  sconce: { w: 200, h: 300 },
  mirror: { w: 360, h: 360 },
  "mirror-arch": { w: 300, h: 440 },
  "wall-art": { w: 320, h: 400 },
  armchair: { w: 400, h: 400 },
  sofa: { w: 640, h: 300 },
  "side-table": { w: 240, h: 300 },
  "coffee-table": { w: 420, h: 220 },
  rug: { w: 520, h: 300 },
  vase: { w: 180, h: 360 },
};

function clamp(n: number) {
  return Math.max(0, Math.min(255, Math.round(n)));
}
function parse(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const f = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  return [parseInt(f.slice(0, 2), 16), parseInt(f.slice(2, 4), 16), parseInt(f.slice(4, 6), 16)];
}
function toHex(r: number, g: number, b: number) {
  return "#" + [r, g, b].map((v) => clamp(v).toString(16).padStart(2, "0")).join("");
}
export function mix(hex: string, other: string, t: number) {
  const a = parse(hex);
  const b = parse(other);
  return toHex(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t);
}
const lighten = (h: string, t: number) => mix(h, "#ffffff", t);
const darken = (h: string, t: number) => mix(h, "#000000", t);

export function productSvg(kind: string, hex: string, uid = ""): string {
  const d = ART_DIMS[kind] ?? ART_DIMS.vase;
  const id = `${kind}${hex.replace("#", "")}${uid}`;
  const g = (n: string) => `url(#${n}${id})`;
  const lin = (n: string, stops: [number, string][], vertical = false) =>
    `<linearGradient id="${n}${id}" x1="0" y1="0" x2="${vertical ? 0 : 1}" y2="${vertical ? 1 : 0}">${stops
      .map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`)
      .join("")}</linearGradient>`;
  const metal = [
    lin("m", [
      [0, darken(hex, 0.35)],
      [0.3, lighten(hex, 0.35)],
      [0.55, hex],
      [1, darken(hex, 0.4)],
    ]),
    lin("mv", [
      [0, lighten(hex, 0.3)],
      [0.5, hex],
      [1, darken(hex, 0.35)],
    ], true),
    lin("d", [
      [0, darken(hex, 0.25)],
      [0.2, lighten(hex, 0.12)],
      [0.7, hex],
      [1, darken(hex, 0.3)],
    ]),
  ].join("");
  const shade = [
    lin("s", [
      [0, "#d9ccb6"],
      [0.35, "#f6efe2"],
      [0.7, "#efe5d3"],
      [1, "#cdbfa6"],
    ]),
    `<radialGradient id="glow${id}" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff6d6" stop-opacity="0.95"/><stop offset="1" stop-color="#ffe7a8" stop-opacity="0"/></radialGradient>`,
  ].join("");
  const wood = "#5a4130";
  const woodL = "#7b5a42";
  let body = "";

  switch (kind) {
    case "pendant":
      body = `<defs>${metal}${shade}</defs>
      <rect x="146" y="0" width="8" height="10" fill="${g("mv")}"/>
      <rect x="149" y="8" width="2" height="150" fill="#2b2622"/>
      <ellipse cx="150" cy="316" rx="120" ry="46" fill="url(#glow${id})"/>
      <path d="M36 318 C36 214 94 152 150 152 C206 152 264 214 264 318 Z" fill="${g("m")}"/>
      <path d="M62 300 C70 220 108 172 150 166 C130 190 106 240 100 318 Z" fill="#fff" opacity=".18"/>
      <ellipse cx="150" cy="318" rx="114" ry="14" fill="#fff0c4"/>
      <ellipse cx="150" cy="319" rx="114" ry="14" fill="none" stroke="${darken(hex, 0.3)}" stroke-width="3"/>
      <circle cx="150" cy="324" r="16" fill="#fffbe9"/>
      <rect x="140" y="146" width="20" height="14" rx="3" fill="${g("mv")}"/>`;
      break;
    case "chandelier": {
      const bulbs = [60, 120, 200, 280, 340]
        .map((x, i) => {
          const y = 232 + Math.sin(((x - 60) / 280) * Math.PI) * 46 - 40;
          const yy = i === 0 || i === 4 ? y + 2 : y;
          return `<ellipse cx="${x}" cy="${yy - 18}" rx="26" ry="26" fill="url(#glow${id})"/>
          <rect x="${x - 6}" y="${yy}" width="12" height="26" rx="3" fill="${g("m")}"/>
          <path d="M${x} ${yy - 4} c-7 -10 -6 -18 0 -26 c6 8 7 16 0 26z" fill="#fff4c9"/>`;
        })
        .join("");
      body = `<defs>${metal}${shade}</defs>
      <rect x="205" y="0" width="10" height="130" fill="${g("m")}"/>
      <rect x="190" y="0" width="40" height="12" rx="4" fill="${g("m")}"/>
      <circle cx="210" cy="140" r="22" fill="${g("m")}"/>
      <path d="M210 150 Q 90 160 60 262 M210 150 Q 150 170 120 292 M210 150 L210 312 M210 150 Q 270 170 300 292 M210 150 Q 330 160 360 262" transform="translate(-10 0)" fill="none" stroke="${hex}" stroke-width="5" stroke-linecap="round"/>
      <ellipse cx="200" cy="300" rx="180" ry="36" fill="none" stroke="${g("m")}" stroke-width="9"/>
      ${bulbs.replace(/y="2/g, 'y="2')}
      <ellipse cx="200" cy="300" rx="180" ry="36" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="2" transform="translate(0 -3)"/>`;
      break;
    }
    case "floor-lamp":
      body = `<defs>${metal}${shade}</defs>
      <ellipse cx="100" cy="500" rx="74" ry="14" fill="#000" opacity=".18"/>
      <ellipse cx="100" cy="494" rx="64" ry="14" fill="${g("m")}"/>
      <rect x="64" y="480" width="72" height="14" fill="${g("m")}"/>
      <ellipse cx="100" cy="480" rx="36" ry="7" fill="${lighten(hex, 0.25)}"/>
      <rect x="96" y="140" width="8" height="340" fill="${g("m")}"/>
      <ellipse cx="100" cy="182" rx="76" ry="14" fill="#fff0c4" opacity=".8"/>
      <path d="M26 182 L40 48 Q100 36 160 48 L174 182 Q100 198 26 182Z" fill="${g("s")}"/>
      <ellipse cx="100" cy="48" rx="60" ry="9" fill="#e9dcc3"/>
      <ellipse cx="100" cy="184" rx="74" ry="13" fill="#fff6d6" opacity=".9"/>`;
      break;
    case "table-lamp":
      body = `<defs>${metal}${shade}</defs>
      <ellipse cx="130" cy="392" rx="70" ry="8" fill="#000" opacity=".16"/>
      <path d="M130 188 C 54 210 34 306 66 362 C 78 384 182 384 194 362 C 226 306 206 210 130 188Z" fill="${g("d")}"/>
      <path d="M78 320 C 70 280 84 236 106 212 C 90 244 92 290 102 360 C 90 358 82 340 78 320Z" fill="#fff" opacity=".22"/>
      <rect x="120" y="150" width="20" height="46" fill="${g("m")}"/>
      <path d="M46 160 L70 18 Q130 6 190 18 L214 160 Q130 178 46 160Z" fill="${g("s")}"/>
      <ellipse cx="130" cy="18" rx="60" ry="8" fill="#e6d8be"/>
      <ellipse cx="130" cy="162" rx="84" ry="12" fill="#fff6d6" opacity=".85"/>`;
      break;
    case "sconce":
      body = `<defs>${metal}${shade}</defs>
      <rect x="18" y="104" width="30" height="104" rx="15" fill="${g("m")}"/>
      <path d="M34 156 Q 90 156 100 190" fill="none" stroke="${g("m")}" stroke-width="8" stroke-linecap="round"/>
      <path d="M62 174 L72 54 Q 128 44 184 54 L194 174 Q128 190 62 174Z" transform="translate(-4 0)" fill="${g("s")}"/>
      <ellipse cx="124" cy="176" rx="64" ry="10" fill="#fff6d6"/>
      <ellipse cx="124" cy="262" rx="70" ry="30" fill="url(#glow${id})" opacity=".6"/>`;
      break;
    case "mirror":
      body = `<defs>${metal}<linearGradient id="gl${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e7eef0"/><stop offset=".45" stop-color="#b9c7cb"/><stop offset=".5" stop-color="#d9e3e5"/><stop offset="1" stop-color="#9fb0b5"/></linearGradient></defs>
      <circle cx="180" cy="180" r="176" fill="${g("m")}"/>
      <circle cx="180" cy="180" r="158" fill="${darken(hex, 0.25)}"/>
      <circle cx="180" cy="180" r="152" fill="url(#gl${id})"/>
      <path d="M70 120 L200 30 L230 38 L100 160Z" fill="#fff" opacity=".28"/>
      <path d="M130 300 L290 150 L310 168 L160 318Z" fill="#fff" opacity=".18"/>`;
      break;
    case "mirror-arch":
      body = `<defs>${metal}<linearGradient id="gl${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e7eef0"/><stop offset=".45" stop-color="#b9c7cb"/><stop offset=".5" stop-color="#d9e3e5"/><stop offset="1" stop-color="#9fb0b5"/></linearGradient></defs>
      <path d="M0 440 V150 A150 150 0 0 1 300 150 V440Z" fill="${g("m")}"/>
      <path d="M16 424 V150 A134 134 0 0 1 284 150 V424Z" fill="${darken(hex, 0.25)}"/>
      <path d="M22 418 V150 A128 128 0 0 1 278 150 V418Z" fill="url(#gl${id})"/>
      <path d="M50 130 L170 30 L206 40 L82 190Z" fill="#fff" opacity=".28"/>
      <path d="M90 400 L250 230 L268 250 L120 410Z" fill="#fff" opacity=".18"/>`;
      break;
    case "wall-art":
      body = `<defs>${metal}</defs>
      <rect x="0" y="0" width="320" height="400" fill="${g("m")}"/>
      <rect x="12" y="12" width="296" height="376" fill="${darken(hex, 0.3)}"/>
      <rect x="18" y="18" width="284" height="364" fill="#f7f3ea"/>
      <rect x="52" y="52" width="216" height="296" fill="#eee5d3"/>
      <circle cx="160" cy="150" r="70" fill="#c9663d" opacity=".9"/>
      <path d="M52 348 L52 250 Q 120 180 190 250 T 268 230 L268 348Z" fill="#8c9a7b"/>
      <path d="M52 348 L52 290 Q 130 240 210 300 T 268 290 L268 348Z" fill="#3d4a3c" opacity=".85"/>
      <rect x="52" y="52" width="216" height="296" fill="none" stroke="#00000014"/>`;
      break;
    case "armchair": {
      const c = hex;
      body = `<defs>${lin("u", [[0, darken(c, 0.12)], [0.5, lighten(c, 0.08)], [1, darken(c, 0.16)]])}${lin("uv", [[0, lighten(c, 0.12)], [1, darken(c, 0.14)]], true)}</defs>
      <ellipse cx="200" cy="384" rx="170" ry="12" fill="#000" opacity=".16"/>
      <polygon points="84,326 98,326 92,384 80,384" fill="${wood}"/>
      <polygon points="302,326 316,326 320,384 308,384" fill="${wood}"/>
      <polygon points="68,320 82,320 70,376 58,376" fill="${woodL}"/>
      <polygon points="318,320 332,320 342,376 330,376" fill="${woodL}"/>
      <path d="M72 250 C 54 98 120 40 200 40 C 280 40 346 98 328 250 Z" fill="${g("u")}"/>
      <path d="M92 230 C 84 120 130 66 200 66 C 270 66 316 120 308 230 Z" fill="${lighten(c, 0.1)}" opacity=".55"/>
      <rect x="36" y="186" width="78" height="140" rx="38" fill="${g("u")}"/>
      <rect x="286" y="186" width="78" height="140" rx="38" fill="${g("u")}"/>
      <rect x="40" y="188" width="70" height="40" rx="20" fill="#fff" opacity=".1"/>
      <rect x="96" y="226" width="208" height="72" rx="30" fill="${g("uv")}"/>
      <rect x="48" y="290" width="304" height="46" rx="22" fill="${darken(c, 0.2)}"/>
      <path d="M96 252 H304" stroke="${darken(c, 0.25)}" stroke-width="2" opacity=".5"/>`;
      break;
    }
    case "sofa": {
      const c = hex;
      body = `<defs>${lin("u", [[0, darken(c, 0.12)], [0.5, lighten(c, 0.08)], [1, darken(c, 0.16)]])}${lin("uv", [[0, lighten(c, 0.12)], [1, darken(c, 0.14)]], true)}</defs>
      <ellipse cx="320" cy="290" rx="300" ry="10" fill="#000" opacity=".16"/>
      <polygon points="60,250 76,250 70,290 58,290" fill="${wood}"/>
      <polygon points="564,250 580,250 584,290 572,290" fill="${wood}"/>
      <rect x="70" y="30" width="500" height="170" rx="40" fill="${g("u")}"/>
      <rect x="92" y="46" width="456" height="120" rx="30" fill="${lighten(c, 0.07)}" opacity=".6"/>
      <rect x="10" y="110" width="92" height="150" rx="40" fill="${g("u")}"/>
      <rect x="538" y="110" width="92" height="150" rx="40" fill="${g("u")}"/>
      <rect x="94" y="140" width="226" height="84" rx="26" fill="${g("uv")}"/>
      <rect x="322" y="140" width="226" height="84" rx="26" fill="${g("uv")}"/>
      <rect x="28" y="214" width="584" height="46" rx="20" fill="${darken(c, 0.2)}"/>
      <path d="M320 146 V222" stroke="${darken(c, 0.3)}" stroke-width="2" opacity=".5"/>
      <rect x="120" y="62" width="110" height="86" rx="18" transform="rotate(-6 175 105)" fill="${mix(c, "#c9a46a", 0.45)}"/>`;
      break;
    }
    case "side-table":
      body = `<defs>${metal}${lin("w", [[0, darken(hex, 0.2)], [0.4, lighten(hex, 0.1)], [1, darken(hex, 0.25)]])}</defs>
      <ellipse cx="120" cy="290" rx="86" ry="9" fill="#000" opacity=".16"/>
      <polygon points="52,86 66,86 38,286 28,286" fill="${wood}"/>
      <polygon points="174,86 188,86 212,286 202,286" fill="${wood}"/>
      <polygon points="112,90 128,90 124,284 116,284" fill="${woodL}"/>
      <rect x="20" y="62" width="200" height="26" rx="4" fill="${g("w")}"/>
      <ellipse cx="120" cy="62" rx="100" ry="18" fill="${lighten(hex, 0.18)}"/>
      <ellipse cx="120" cy="62" rx="100" ry="18" fill="none" stroke="${darken(hex, 0.3)}" stroke-width="1.5"/>`;
      break;
    case "coffee-table":
      body = `<defs>${lin("w", [[0, darken(hex, 0.2)], [0.4, lighten(hex, 0.1)], [1, darken(hex, 0.25)]])}</defs>
      <ellipse cx="210" cy="208" rx="190" ry="9" fill="#000" opacity=".16"/>
      <path d="M70 70 L86 70 L84 200 L72 200Z" fill="${wood}"/>
      <path d="M334 70 L350 70 L350 200 L338 200Z" fill="${wood}"/>
      <path d="M170 70 H250 L246 190 H174Z" fill="${woodL}" opacity=".7"/>
      <rect x="8" y="46" width="404" height="30" rx="14" fill="${g("w")}"/>
      <rect x="8" y="46" width="404" height="12" rx="6" fill="${lighten(hex, 0.2)}"/>`;
      break;
    case "rug": {
      const b = darken(hex, 0.18);
      body = `<polygon points="70,0 450,0 520,300 0,300" fill="${hex}"/>
      <polygon points="82,14 438,14 498,284 22,284" fill="none" stroke="${b}" stroke-width="6"/>
      <polygon points="104,34 416,34 470,262 50,262" fill="none" stroke="${lighten(hex, 0.25)}" stroke-width="3" stroke-dasharray="14 8"/>
      <polygon points="140,62 380,62 420,230 100,230" fill="${lighten(hex, 0.1)}" opacity=".7"/>
      <polygon points="190,92 330,92 354,196 166,196" fill="${b}" opacity=".35"/>
      <g stroke="${lighten(hex, 0.3)}" stroke-width="1.5" opacity=".6">${Array.from({ length: 34 }, (_, i) => `<line x1="${i * 15.3}" y1="300" x2="${i * 15.3 + (i - 17) * 1.2}" y2="306"/>`).join("")}</g>`;
      break;
    }
    case "vase":
    default:
      body = `<defs>${lin("c", [[0, darken(hex, 0.25)], [0.35, lighten(hex, 0.28)], [0.65, hex], [1, darken(hex, 0.3)]])}</defs>
      <ellipse cx="90" cy="350" rx="64" ry="8" fill="#000" opacity=".16"/>
      <path d="M62 8 H118 Q 112 20 112 52 C 112 96 170 130 170 230 C 170 310 150 348 130 348 H50 C 30 348 10 310 10 230 C 10 130 68 96 68 52 Q 68 20 62 8Z" fill="${g("c")}"/>
      <ellipse cx="90" cy="8" rx="28" ry="5" fill="${darken(hex, 0.45)}"/>
      <path d="M40 240 C 40 170 62 126 80 100 C 62 140 58 190 62 300 C 46 300 40 270 40 240Z" fill="#fff" opacity=".25"/>
      <g stroke="#3b5a2e" stroke-width="3" fill="none" stroke-linecap="round"><path d="M90 8 C 80 -30 60 -50 50 -70"/></g>`;
  }
  const vb = kind === "vase" ? `0 -80 ${d.w} ${d.h + 80}` : `0 0 ${d.w} ${d.h}`;
  const ad = artDims(kind);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${ad.w * 2}" height="${ad.h * 2}" viewBox="${vb}" preserveAspectRatio="xMidYMid meet">${body}</svg>`;
}

export function artDims(kind: string) {
  const d = ART_DIMS[kind] ?? ART_DIMS.vase;
  return kind === "vase" ? { w: d.w, h: d.h + 80 } : d;
}

export function svgDataUrl(svg: string) {
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

/** Real-world centimetres represented by one SVG unit, for scaling cut-outs in the visualiser. */
export function cmPerUnit(kind: string, p: { widthCm: number; heightCm: number }) {
  switch (kind) {
    case "pendant": return p.widthCm / 228;
    case "chandelier": return p.widthCm / 360;
    case "floor-lamp": return p.heightCm / 505;
    case "table-lamp": return p.heightCm / 370;
    case "sconce": return p.heightCm / 270;
    case "mirror": return p.widthCm / 352;
    case "mirror-arch": return p.heightCm / 440;
    case "wall-art": return p.heightCm / 400;
    case "armchair": return p.widthCm / 328;
    case "sofa": return p.widthCm / 620;
    case "side-table": return p.widthCm / 200;
    case "coffee-table": return p.widthCm / 404;
    case "rug": return p.widthCm / 520;
    default: return p.heightCm / 340;
  }
}
