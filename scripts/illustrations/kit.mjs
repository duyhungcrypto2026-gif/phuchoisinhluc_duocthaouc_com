// Bộ hình vẽ dùng chung cho ảnh minh hoạ bài viết. Mỗi hàm trả về một đoạn SVG.
export const W = 1200;
export const H = 675;
export const C = {
  cream: "#f6ead2", paper: "#fbf4e4", white: "#fdfaf1", sand: "#e6cfa3", wood: "#b97f4c", woodDark: "#8a5833", woodLight: "#d3a06a",
  sage: "#a9bd8a", leaf: "#7d9c4c", forest: "#46642a", deep: "#2c4425", mint: "#c9d8b8", ochre: "#e2a83f", amber: "#f0bf5c",
  terra: "#c8653c", red: "#c4432f", pumpkin: "#e08a32", carrot: "#e87f2f", brown: "#7a4a2b", rice: "#c99a5b", blush: "#eec1a4",
  sky: "#b9d3cf", teal: "#4f8583", night: "#2f4256", indigo: "#44597a", plum: "#7d4a5c", lilac: "#b9a3c4", grey: "#b9b5a6", ink: "#33372a",
};

let seed = 1;
export const reseed = (value) => (seed = value);
export const rand = (from = 0, to = 1) => {
  seed = (seed * 16807) % 2147483647;
  return from + ((seed - 1) / 2147483646) * (to - from);
};
export const pick = (list) => list[Math.floor(rand(0, list.length - 0.001))];
const n = (value) => Math.round(value * 10) / 10;
let ids = 0;

/** Tô màu một hình rồi thêm sáng bên trái, tối bên phải để có khối. */
export const solid = (d, color, { light = 0.28, dark = 0.24, extra = "" } = {}) => {
  const id = `k${(ids += 1)}`;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${color}"/><g clip-path="url(#${id})">${extra}<path d="${d}" fill="url(#lit)" opacity="${light}"/><path d="${d}" fill="url(#dim)" opacity="${dark}"/></g>`;
};
export const at = (x, y, content, { s = 1, r = 0, flip = false, o = 1 } = {}) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${r}) scale(${flip ? -s : s} ${s})"${o < 1 ? ` opacity="${o}"` : ""}>${content}</g>`;
export const shadow = (rx, ry = rx * 0.16, y = 0, x = rx * 0.12) => `<ellipse cx="${n(x)}" cy="${y}" rx="${n(rx)}" ry="${n(ry)}" fill="#3a2a16" opacity=".3" filter="url(#soft)"/>`;
export const line = (d, color, width = 4, extra = "") => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
export const dot = (x, y, r, color, o = 1) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${color}" opacity="${o}"/>`;
export const oval = (x, y, rx, ry, color, r = 0, o = 1) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${color}" opacity="${o}" transform="rotate(${n(r)} ${n(x)} ${n(y)})"/>`;
const circle = (r, x = 0, y = 0) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;
const ellipse = (rx, ry, x = 0, y = 0) => `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`;
const box = (x, y, w, h, r = 0) => `M${x + r} ${y}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - 2 * r}q0 ${r} ${-r} ${r}h${-(w - 2 * r)}q${-r} 0 ${-r} ${-r}v${-(h - 2 * r)}q0 ${-r} ${r} ${-r}Z`;
export const shape = { circle, ellipse, box };

// Phông nền
export const room = (wall, table, { horizon = 420, light = true, cloth } = {}) => `
  <rect width="${W}" height="${H}" fill="${wall}"/>
  ${light ? `<g opacity=".34" filter="url(#soft)"><path d="M140 0L420 0L640 ${horizon}L330 ${horizon}Z" fill="#fff7dc"/><path d="M470 0L640 0L880 ${horizon}L690 ${horizon}Z" fill="#fff7dc"/></g>` : ""}
  <rect y="${horizon}" width="${W}" height="${H - horizon}" fill="${table}"/>
  <rect y="${horizon}" width="${W}" height="${H - horizon}" fill="url(#floor)" opacity=".5"/>
  ${[0.22, 0.5, 0.8].map((part) => line(`M0 ${n(horizon + (H - horizon) * part)}C300 ${n(horizon + (H - horizon) * part - 6)} 800 ${n(horizon + (H - horizon) * part + 8)} 1200 ${n(horizon + (H - horizon) * part)}`, "#5a3517", 2, 'opacity=".12"')).join("")}
  <rect y="${horizon}" width="${W}" height="5" fill="#fff" opacity=".25"/>
  ${cloth ? `<path d="M250 ${horizon + 40}L960 ${horizon + 40}L1060 675L140 675Z" fill="${cloth}"/>${[0.15, 0.85].map((part) => line(`M${n(250 + 710 * part)} ${horizon + 40}L${n(140 + 920 * part)} 675`, "#fff", 6, 'opacity=".45"')).join("")}` : ""}`;
export const flat = (color, patternColor) => `<rect width="${W}" height="${H}" fill="${color}"/>${patternColor ? Array.from({ length: 13 }, (_, i) => line(`M${i * 100 - 10} 0L${i * 100 + 10} 675`, patternColor, 16, 'opacity=".35"')).join("") : ""}`;

export const windowFrame = (x, y, w, h, view, frame = C.white) => {
  const id = `k${(ids += 1)}`;
  return `<rect x="${x - 16}" y="${y - 16}" width="${w + 32}" height="${h + 32}" rx="8" fill="${frame}"/><clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})">${view}</g><rect x="${x + w / 2 - 6}" y="${y}" width="12" height="${h}" fill="${frame}"/><rect x="${x}" y="${y + h * 0.45}" width="${w}" height="10" fill="${frame}"/><rect x="${x - 34}" y="${y + h + 12}" width="${w + 68}" height="20" rx="5" fill="${frame}"/><rect x="${x - 34}" y="${y + h + 28}" width="${w + 68}" height="6" fill="#000" opacity=".1"/>`;
};
export const curtain = (x, w, h, color) => at(x, 0, solid(`M0 0H${w}C${w * 0.8} ${h * 0.4} ${w * 1.1} ${h * 0.7} ${w * 0.9} ${h}H0Z`, color, { extra: [0.25, 0.5, 0.75].map((p) => line(`M${w * p} 0C${w * p - 14} ${h * 0.4} ${w * p + 14} ${h * 0.7} ${w * p} ${h}`, "#000", 7, 'opacity=".09"')).join("") }));

// Cây lá
export const leaf = (length, color, width = length * 0.36) => `${solid(`M0 0C${n(width)} ${n(-length * 0.25)} ${n(width * 0.9)} ${n(-length * 0.75)} 0 ${n(-length)}C${n(-width * 0.9)} ${n(-length * 0.75)} ${n(-width)} ${n(-length * 0.25)} 0 0Z`, color)}${line(`M0 0V${n(-length * 0.86)}`, "#fff", Math.max(1.5, length * 0.022), 'opacity=".35"')}`;
export const sprig = (length, color, { pairs = 5, size = length * 0.24, stem = color, round = false } = {}) =>
  line(`M0 0C6 ${n(-length * 0.4)} -6 ${n(-length * 0.7)} 0 ${n(-length)}`, stem, Math.max(3, length * 0.022)) +
  Array.from({ length: pairs }, (_, i) => {
    const y = -length * (0.2 + (0.72 * i) / pairs);
    const scale = 1 - i * 0.07;
    return [-1, 1].map((side) => at(0, y, leaf(size * scale, color, round ? size * 0.62 : size * 0.36), { r: side * (52 - i * 3) })).join("");
  }).join("") + at(0, -length, leaf(size * 0.75, color, round ? size * 0.5 : undefined));
export const plant = (pot, color, { height = 210, round = false } = {}) =>
  shadow(62) + [-32, 24, -8, 40].map((r, i) => at(0, -78, sprig(height * (1 - i * 0.1), i % 2 ? color : C.forest, { pairs: 4, round }), { r })).join("") + solid("M-54 -92H54L42 0Q0 8 -42 0Z", pot) + solid(box(-60, -104, 120, 22, 6), pot);
export const wheat = (length, color = C.ochre) =>
  line(`M0 0Q10 ${-length * 0.5} 0 ${-length * 0.72}`, C.rice, 4) + Array.from({ length: 7 }, (_, i) => [-1, 1].map((side) => at(0, -length * 0.66 - i * length * 0.05, solid(`M0 0C9 -8 9 -24 0 -32C-7 -22 -7 -8 0 0Z`, color) + line("M0 -30V-54", color, 1.6), { r: side * 24 })).join("")).join("") + at(0, -length, solid("M0 0C8 -8 8 -24 0 -32C-7 -22 -7 -8 0 0Z", color));
export const flower = (petal, core = C.ochre, { petals = 8, size = 34 } = {}) => Array.from({ length: petals }, (_, i) => at(0, 0, leaf(size, petal, size * 0.42), { r: (360 / petals) * i })).join("") + dot(0, 0, size * 0.27, core);

// Đồ dùng
export const steam = (height = 120, color = "#fff") => [-34, 0, 34].map((x, i) => line(`M${x} 0C${x - 22} ${-height * 0.3} ${x + 24} ${-height * 0.6} ${x - 4} ${-height * (i === 1 ? 1.1 : 0.85)}`, color, 9, 'opacity=".5" filter="url(#blur)"')).join("");
/** Bát nhìn chếch: miệng ở y=0, đáy phía dưới. */
export const bowl = (w, color, content = "", { depth = w * 0.42, inside, band } = {}) => {
  const ry = w * 0.15;
  const id = `k${(ids += 1)}`;
  return `${at(0, depth + 8, shadow(w * 0.42))}${solid(`M${-w * 0.2} ${depth}h${w * 0.4}l-6 ${w * 0.05}h${-w * 0.4 + 12}Z`, color)}${solid(`M${-w / 2} 0C${-w / 2} ${depth * 0.75} ${-w * 0.26} ${depth} 0 ${depth}S${w / 2} ${depth * 0.75} ${w / 2} 0Z`, color, { extra: band ? line(`M${-w / 2} ${depth * 0.3}Q0 ${depth * 0.72} ${w / 2} ${depth * 0.3}`, band, w * 0.035) : "" })}
  <path d="${ellipse(w / 2, ry)}" fill="${color}"/><path d="${ellipse(w / 2, ry)}" fill="#fff" opacity=".4"/>
  <clipPath id="${id}"><path d="M${-w * 0.46} 0a${w * 0.46} ${ry * 0.84} 0 0 0 ${w * 0.92} 0V${-w}H${-w * 0.46}Z"/></clipPath><path d="${ellipse(w * 0.46, ry * 0.84)}" fill="${inside ?? color}"/><path d="${ellipse(w * 0.46, ry * 0.84)}" fill="#000" opacity=".1"/><g clip-path="url(#${id})">${content}</g>`;
};
export const heap = (w, h, color) => solid(`M${-w / 2} 12C${-w * 0.42} ${-h * 0.7} ${-w * 0.15} ${-h} 0 ${-h}S${w * 0.42} ${-h * 0.7} ${w / 2} 12Q0 ${w * 0.16} ${-w / 2} 12Z`, color);
/** Hạt rải trong một hình bầu dục hoặc một ụ. */
export const grains = (count, rx, ry, colors, { size = 6, long = 1.8, mound = 0 } = {}) =>
  Array.from({ length: count }, () => {
    const a = rand(0, Math.PI * 2);
    const d = Math.sqrt(rand());
    const x = Math.cos(a) * d * rx;
    const y = Math.sin(a) * d * ry - mound * (1 - (x / rx) ** 2);
    return [y, oval(x, y, size * long, size, pick(colors), rand(-80, 80)) + oval(x - size * 0.3, y - size * 0.35, size * long * 0.35, size * 0.25, "#fff", 0, 0.35)];
  }).sort((a, b) => a[0] - b[0]).map((item) => item[1]).join("");
export const cup = (w, color, drink, { handle = true } = {}) => {
  const h = w * 0.72;
  return `${at(0, h, shadow(w * 0.5))}${handle ? line(`M${w * 0.46} ${h * 0.18}C${w * 0.86} ${h * 0.1} ${w * 0.8} ${h * 0.72} ${w * 0.36} ${h * 0.72}`, color, w * 0.085) : ""}${solid(`M${-w / 2} 0C${-w * 0.48} ${h * 0.75} ${-w * 0.3} ${h} ${-w * 0.22} ${h}H${w * 0.22}C${w * 0.3} ${h} ${w * 0.48} ${h * 0.75} ${w / 2} 0Z`, color)}<path d="${ellipse(w / 2, w * 0.13)}" fill="${color}"/><path d="${ellipse(w / 2, w * 0.13)}" fill="#fff" opacity=".45"/><path d="${ellipse(w * 0.44, w * 0.1, 0, 3)}" fill="${drink}"/>`;
};
export const saucer = (w, color) => solid(ellipse(w / 2, w * 0.1), color) + `<path d="${ellipse(w * 0.32, w * 0.055, 0, -3)}" fill="#000" opacity=".08"/>`;
export const teapot = (color, lid = color) =>
  `${shadow(120, 18)}${line("M-104 -112C-186 -124 -190 -30 -96 -36", C.woodDark, 15)}${solid("M92 -76C130 -78 134 -128 168 -142L182 -128C160 -104 156 -44 92 -30Z", color)}${solid("M-112 -84C-112 -146 -58 -166 0 -166S112 -146 112 -84S66 0 0 0S-112 -28 -112 -84Z", color)}${solid("M-62 -154C-50 -186 50 -186 62 -154Q0 -138 -62 -154Z", lid)}${solid(circle(12, 0, -188), lid)}`;
export const pot = (w, color, content = "") => {
  const h = w * 0.5;
  return `${at(0, h, shadow(w * 0.52))}${[-1, 1].map((side) => at((side * w) / 2, h * 0.28, solid(box(-26, -12, 52, 24, 11), color))).join("")}${solid(`M${-w / 2} 0V${h * 0.78}Q${-w / 2} ${h} ${-w * 0.38} ${h}H${w * 0.38}Q${w / 2} ${h} ${w / 2} ${h * 0.78}V0Z`, color)}<path d="${ellipse(w / 2, w * 0.13)}" fill="${color}"/><path d="${ellipse(w / 2, w * 0.13)}" fill="#fff" opacity=".35"/><path d="${ellipse(w * 0.465, w * 0.112)}" fill="#e7c178"/>${content}`;
};
export const jar = (w, h, fill, level = 0.75, { lid = C.wood, content = "", tag } = {}) => {
  const top = -h;
  const id = `k${(ids += 1)}`;
  const body = box(-w / 2, top + 18, w, h - 18, 20);
  return `${shadow(w * 0.55)}<clipPath id="${id}"><path d="${body}"/></clipPath><path d="${body}" fill="#fff" opacity=".45"/><g clip-path="url(#${id})"><rect x="${-w / 2}" y="${n(-h * level)}" width="${w}" height="${n(h * level)}" fill="${fill}"/>${at(0, -h * level, content)}<path d="${body}" fill="url(#dim)" opacity=".25"/></g><rect x="${-w / 2 + 12}" y="${top + 40}" width="10" height="${h * 0.6}" rx="5" fill="#fff" opacity=".55"/><path d="${body}" fill="none" stroke="#fff" stroke-width="4" opacity=".7"/>${solid(box(-w / 2 + 4, top - 8, w - 8, 32, 7), lid)}${tag ? solid(box(-w * 0.3, -h * 0.5, w * 0.6, h * 0.24, 4), tag) + [0.42, 0.35].map((p) => line(`M${-w * 0.2} ${-h * p}H${w * 0.2}`, C.brown, 3, 'opacity=".5"')).join("") : ""}`;
};
export const glass = (w, h, drink, level = 0.78) => {
  const d = `M${-w / 2} ${-h}L${-w * 0.4} 0H${w * 0.4}L${w / 2} ${-h}Z`;
  const id = `k${(ids += 1)}`;
  return `${shadow(w * 0.55)}<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="#fff" opacity=".4"/><g clip-path="url(#${id})"><rect x="${-w / 2}" y="${-h * level}" width="${w}" height="${h * level}" fill="${drink}"/><path d="${ellipse(w * 0.49, w * 0.09, 0, -h * level)}" fill="#fff" opacity=".45"/><path d="${d}" fill="url(#dim)" opacity=".2"/></g><path d="${d}" fill="none" stroke="#fff" stroke-width="4" opacity=".75"/><path d="${ellipse(w / 2, w * 0.1, 0, -h)}" fill="none" stroke="#fff" stroke-width="4" opacity=".8"/>`;
};
export const bottle = (w, h, color, cap, label = "") => `${shadow(w * 0.6)}${solid(`M${-w * 0.2} ${-h}H${w * 0.2}V${-h * 0.8}C${w * 0.24} ${-h * 0.72} ${w / 2} ${-h * 0.72} ${w / 2} ${-h * 0.58}V-14Q${w / 2} 0 ${w / 2 - 14} 0H${-w / 2 + 14}Q${-w / 2} 0 ${-w / 2} -14V${-h * 0.58}C${-w / 2} ${-h * 0.72} ${-w * 0.24} ${-h * 0.72} ${-w * 0.2} ${-h * 0.8}Z`, color)}${solid(box(-w * 0.25, -h - 26, w * 0.5, 40, 6), cap)}${label}`;
export const spoon = (length, color = C.wood) => solid(`M-7 0L-5 ${-length * 0.7}H5L7 0Q0 8 -7 0Z`, color) + at(0, -length * 0.83, solid(ellipse(length * 0.1, length * 0.16), color) + `<path d="${ellipse(length * 0.07, length * 0.12)}" fill="#000" opacity=".14"/>`);
export const chopsticks = (length, color = C.woodDark) => [-9, 9].map((x) => solid(`M${x - 6} 0L${x * 0.4 - 2.5} ${-length}H${x * 0.4 + 2.5}L${x + 6} 0Z`, color)).join("");
export const board = (w, h, color = C.woodLight) => `${at(0, h * 0.52, shadow(w * 0.5, 22))}${solid(box(-w / 2, -h / 2 + 12, w, h, 26), C.woodDark)}${solid(box(-w / 2, -h / 2, w, h, 26), color)}${[-0.2, 0.08, 0.3].map((p) => line(`M${-w * 0.44} ${h * p}Q0 ${h * p + 12} ${w * 0.44} ${h * p - 4}`, C.brown, 2, 'opacity=".22"')).join("")}`;
export const cloth = (w, h, color, stripe = "#fff") => solid(`M${-w / 2} ${-h / 2}Q0 ${-h / 2 - 16} ${w / 2} ${-h / 2 + 6}L${w / 2 + 14} ${h / 2}Q0 ${h / 2 + 18} ${-w / 2 - 10} ${h / 2 - 4}Z`, color, { extra: [-0.32, -0.24, 0.24, 0.32].map((p) => line(`M${w * p} ${-h}L${w * p * 1.05} ${h}`, stripe, 5, 'opacity=".6"')).join("") });
export const book = (color) => `${shadow(150, 16)}${solid("M-152 -12Q-76 -34 0 -10Q76 -34 152 -12V6Q76 -14 0 8Q-76 -14 -152 6Z", color)}${solid("M-142 -26Q-72 -52 0 -20Q72 -52 142 -26V-8Q72 -30 0 0Q-72 -30 -142 -8Z", C.paper)}${line("M0 -20V0", C.grey, 3)}${[0, 1].map((i) => line(`M-120 ${-30 + i * 9}Q-66 ${-46 + i * 9} -18 ${-26 + i * 9}`, C.grey, 2.5) + line(`M120 ${-30 + i * 9}Q66 ${-46 + i * 9} 18 ${-26 + i * 9}`, C.grey, 2.5)).join("")}`;
export const clock = (r, color, hours = [10, 10]) => `${solid(circle(r), color)}<circle r="${r * 0.82}" fill="${C.paper}"/>${Array.from({ length: 12 }, (_, i) => at(0, 0, `<rect x="-2.5" y="${-r * 0.75}" width="5" height="${r * (i % 3 ? 0.09 : 0.16)}" fill="${C.ink}"/>`, { r: i * 30 })).join("")}${at(0, 0, line(`M0 0V${-r * 0.42}`, C.ink, r * 0.07), { r: hours[0] * 30 })}${at(0, 0, line(`M0 0V${-r * 0.6}`, C.ink, r * 0.05), { r: hours[1] * 6 })}${dot(0, 0, r * 0.07, C.terra)}`;
export const lamp = (color) => `${shadow(60)}${solid(ellipse(56, 12, 0, -6), C.brown)}${line("M0 -10V-150", C.brown, 9)}<circle cy="-170" r="190" fill="url(#glow)"/>${solid("M-52 -250H52L88 -140H-88Z", color)}`;
export const basket = (w, content) => `${shadow(w * 0.5)}${at(0, -w * 0.32, content)}${solid(`M${-w / 2} ${-w * 0.34}H${w / 2}L${w * 0.4} 0Q0 14 ${-w * 0.4} 0Z`, C.woodLight, { extra: Array.from({ length: 4 }, (_, row) => Array.from({ length: 13 }, (_, i) => `<rect x="${n(-w / 2 + (i + (row % 2) / 2) * (w / 12))}" y="${n(-w * 0.32 + row * w * 0.085)}" width="${n(w / 15)}" height="${n(w * 0.055)}" rx="5" fill="${C.woodDark}" opacity=".35"/>`).join("")).join("") })}${solid(box(-w / 2 - 8, -w * 0.38, w + 16, 22, 10), C.wood)}`;

// Thực phẩm. Gốc toạ độ ở đáy, trừ khi ghi khác.
export const carrot = (length, { greens = true } = {}) => (greens ? [-24, 0, 24].map((r) => at(0, -length + 6, sprig(length * 0.42, C.leaf, { pairs: 4, size: 20 }), { r })).join("") : "") + solid(`M0 0C${length * 0.06} ${-length * 0.3} ${length * 0.17} ${-length * 0.7} ${length * 0.14} ${-length * 0.94}Q0 ${-length * 1.05} ${-length * 0.14} ${-length * 0.94}C${-length * 0.17} ${-length * 0.7} ${-length * 0.06} ${-length * 0.3} 0 0Z`, C.carrot, { extra: [0.3, 0.52, 0.7, 0.84].map((p, i) => line(`M${i % 2 ? 0 : -length * 0.14} ${-length * p}h${length * 0.09}`, C.brown, 3, 'opacity=".3"')).join("") });
export const daikon = (length) => [-30, -8, 16, 34].map((r) => at(0, -length + 10, sprig(length * 0.5, C.leaf, { pairs: 4, size: 32 }), { r })).join("") + solid(`M0 0C${length * 0.05} ${-length * 0.12} ${length * 0.17} ${-length * 0.2} ${length * 0.17} ${-length * 0.55}C${length * 0.17} ${-length * 0.9} ${length * 0.12} ${-length} 0 ${-length}S${-length * 0.17} ${-length * 0.9} ${-length * 0.17} ${-length * 0.55}C${-length * 0.17} ${-length * 0.2} ${-length * 0.05} ${-length * 0.12} 0 0Z`, C.white, { dark: 0.3, extra: `<rect x="-90" y="${-length}" width="180" height="${length * 0.2}" fill="${C.mint}" opacity=".7"/>` });
export const pumpkin = (w, color = C.pumpkin) => `${shadow(w * 0.5)}${[-0.3, 0.3, -0.16, 0.16, 0].map((p) => solid(ellipse(w * 0.21, w * 0.34, w * p, -w * 0.34), color, { light: 0.2, dark: 0.3 })).join("")}${solid(`M-9 ${-w * 0.64}C-8 ${-w * 0.76} 6 ${-w * 0.8} 22 ${-w * 0.84}L34 ${-w * 0.78}C18 ${-w * 0.74} 12 ${-w * 0.7} 12 ${-w * 0.63}Z`, C.forest)}`;
export const pumpkinSlice = (w) => solid(`M${-w / 2} ${-w * 0.2}C${-w * 0.4} ${w * 0.16} ${w * 0.4} ${w * 0.16} ${w / 2} ${-w * 0.2}C${w * 0.3} ${w * 0.02} ${-w * 0.3} ${w * 0.02} ${-w / 2} ${-w * 0.2}Z`, C.amber) + line(`M${-w / 2} ${-w * 0.2}C${-w * 0.4} ${w * 0.16} ${w * 0.4} ${w * 0.16} ${w / 2} ${-w * 0.2}`, C.pumpkin, w * 0.05) + [-0.12, 0, 0.12].map((p) => oval(w * p, -w * 0.035, w * 0.022, w * 0.04, C.paper)).join("");
export const tomato = (r) => shadow(r * 0.9) + solid(`M0 ${-r * 1.7}C${r * 1.1} ${-r * 1.9} ${r * 1.3} ${-r * 0.2} 0 0C${-r * 1.3} ${-r * 0.2} ${-r * 1.1} ${-r * 1.9} 0 ${-r * 1.7}Z`, C.red) + oval(-r * 0.45, -r * 1.2, r * 0.16, r * 0.26, "#fff", 25, 0.45) + [0, 72, 144, 216, 288].map((a) => at(0, -r * 1.68, leaf(r * 0.55, C.leaf), { r: a })).join("");
export const apple = (r, color = C.red) => shadow(r * 0.9) + solid(`M0 ${-r * 1.65}C${r * 0.5} ${-r * 2.05} ${r * 1.25} ${-r * 1.6} ${r} ${-r * 0.8}C${r * 0.8} ${-r * 0.1} ${r * 0.35} ${r * 0.05} 0 ${-r * 0.06}C${-r * 0.35} ${r * 0.05} ${-r * 0.8} ${-r * 0.1} ${-r} ${-r * 0.8}C${-r * 1.25} ${-r * 1.6} ${-r * 0.5} ${-r * 2.05} 0 ${-r * 1.65}Z`, color) + oval(-r * 0.5, -r * 1.25, r * 0.13, r * 0.28, "#fff", 20, 0.45) + line(`M0 ${-r * 1.62}Q4 ${-r * 1.95} ${r * 0.18} ${-r * 2.1}`, C.brown, 6) + at(r * 0.1, -r * 1.9, leaf(r * 0.7, C.leaf), { r: 62 });
export const orange = (r, color = C.carrot) => shadow(r * 0.9) + solid(circle(r, 0, -r), color) + oval(-r * 0.4, -r * 1.4, r * 0.14, r * 0.24, "#fff", 30, 0.4) + at(0, -r * 1.94, leaf(r * 0.6, C.leaf), { r: 60 });
/** Lát cam, chanh; gốc ở tâm. */
export const citrus = (r, color = C.ochre) => solid(circle(r), color) + `<circle r="${r * 0.88}" fill="${C.paper}"/>` + Array.from({ length: 8 }, (_, i) => at(0, 0, `<path d="M0 ${-r * 0.08}L${r * 0.26} ${-r * 0.74}Q0 ${-r * 0.9} ${-r * 0.26} ${-r * 0.74}Z" fill="${color}"/>`, { r: i * 45 })).join("");
export const broccoli = (s) => solid(`M${-s * 0.12} 0L${-s * 0.2} ${-s * 0.5}H${s * 0.2}L${s * 0.12} 0Q0 6 ${-s * 0.12} 0Z`, C.sage) + [[-0.32, -0.55, 0.22], [0.32, -0.55, 0.22], [-0.18, -0.74, 0.24], [0.18, -0.74, 0.24], [0, -0.58, 0.25], [0, -0.88, 0.2]].map(([x, y, r]) => solid(circle(s * r, s * x, s * y), C.forest) + dot(s * (x - 0.06), s * (y - 0.07), s * 0.045, C.leaf) + dot(s * (x + 0.05), s * (y - 0.02), s * 0.035, C.leaf)).join("");
export const mushroom = (s, color = C.brown) => solid(`M${-s * 0.16} 0Q${-s * 0.1} ${-s * 0.4} ${-s * 0.14} ${-s * 0.5}H${s * 0.14}Q${s * 0.1} ${-s * 0.4} ${s * 0.16} 0Q0 8 ${-s * 0.16} 0Z`, C.cream) + solid(`M${-s * 0.52} ${-s * 0.42}C${-s * 0.5} ${-s * 0.95} ${s * 0.5} ${-s * 0.95} ${s * 0.52} ${-s * 0.42}Q0 ${-s * 0.3} ${-s * 0.52} ${-s * 0.42}Z`, color) + [[-0.2, -0.62], [0.05, -0.72], [0.24, -0.56]].map(([x, y]) => oval(s * x, s * y, s * 0.06, s * 0.035, C.cream, 0, 0.55)).join("");
export const ginger = (s) => solid(`M${-s} ${-s * 0.1}C${-s * 1.1} ${-s * 0.5} ${-s * 0.6} ${-s * 0.6} ${-s * 0.45} ${-s * 0.42}C${-s * 0.5} ${-s * 0.9} ${-s * 0.05} ${-s * 0.95} ${-s * 0.05} ${-s * 0.5}C${s * 0.1} ${-s * 0.75} ${s * 0.55} ${-s * 0.75} ${s * 0.5} ${-s * 0.4}C${s * 0.9} ${-s * 0.6} ${s * 1.15} ${-s * 0.2} ${s * 0.8} 0Q0 ${s * 0.12} ${-s} ${-s * 0.1}Z`, C.rice, { extra: [-0.6, -0.1, 0.4].map((p) => line(`M${s * p} ${-s * 0.6}q${s * 0.12} ${s * 0.3} 0 ${s * 0.6}`, C.brown, 2.5, 'opacity=".4"')).join("") });
export const cinnamon = (length) => solid(box(-11, -length, 22, length, 9), C.brown) + line(`M0 ${-length + 6}V-6`, C.woodDark, 5) + oval(0, -length + 4, 10, 5, C.rice);
export const starAnise = (r) => Array.from({ length: 8 }, (_, i) => at(0, 0, leaf(r, C.brown, r * 0.3) + dot(0, -r * 0.55, r * 0.09, C.ochre), { r: i * 45 })).join("") + dot(0, 0, r * 0.16, C.woodDark);
/** Khối đậu phụ nhìn chếch. */
export const tofu = (s, color = C.white) => `<path d="M${-s} ${-s * 0.9}L0 ${-s * 1.3}L${s} ${-s * 0.9}L0 ${-s * 0.5}Z" fill="${color}"/><path d="M${-s} ${-s * 0.9}L0 ${-s * 0.5}V${s * 0.3}L${-s} ${-s * 0.1}Z" fill="#eadfc4"/><path d="M${s} ${-s * 0.9}L0 ${-s * 0.5}V${s * 0.3}L${s} ${-s * 0.1}Z" fill="#d6c6a2"/>`;
export const fish = (length, color = C.teal) => solid(`M${-length * 0.5} 0C${-length * 0.3} ${-length * 0.24} ${length * 0.1} ${-length * 0.24} ${length * 0.34} ${-length * 0.03}L${length * 0.52} ${-length * 0.15}Q${length * 0.45} 0 ${length * 0.52} ${length * 0.15}L${length * 0.34} ${length * 0.03}C${length * 0.1} ${length * 0.24} ${-length * 0.3} ${length * 0.24} ${-length * 0.5} 0Z`, color, { extra: `<path d="M${-length * 0.5} 0C${-length * 0.3} ${length * 0.24} ${length * 0.1} ${length * 0.24} ${length * 0.34} ${length * 0.03}Q0 ${length * 0.06} ${-length * 0.5} 0Z" fill="#fff" opacity=".45"/>` }) + line(`M${-length * 0.27} ${-length * 0.12}Q${-length * 0.2} 0 ${-length * 0.27} ${length * 0.12}`, "#fff", 3, 'opacity=".6"') + dot(-length * 0.37, -length * 0.03, length * 0.022, C.ink) + [0, 1, 2].map((i) => line(`M${-length * 0.12 + i * length * 0.12} ${-length * 0.08}q${length * 0.05} ${length * 0.07} 0 ${length * 0.14}`, "#fff", 2.5, 'opacity=".45"')).join("");
export const egg = (r, color = C.blush) => shadow(r * 0.8) + solid(`M0 ${-r * 2.4}C${r * 0.8} ${-r * 2.4} ${r * 1.05} ${-r * 0.2} 0 0C${-r * 1.05} ${-r * 0.2} ${-r * 0.8} ${-r * 2.4} 0 ${-r * 2.4}Z`, color);
/** Trứng luộc bổ đôi; gốc ở tâm. */
export const halfEgg = (r) => solid(ellipse(r, r * 1.2), C.white) + solid(circle(r * 0.52, 0, r * 0.12), C.amber);
export const banana = (s, color = C.amber) => solid(`M${-s} ${-s * 0.5}C${-s * 0.6} ${s * 0.3} ${s * 0.5} ${s * 0.4} ${s} ${-s * 0.42}L${s * 0.9} ${-s * 0.56}C${s * 0.4} ${-s * 0.02} ${-s * 0.4} ${-s * 0.05} ${-s * 0.84} ${-s * 0.62}Z`, color) + solid(`M${s * 0.9} ${-s * 0.56}l${s * 0.1} ${s * 0.14}l${s * 0.1} ${-s * 0.1}l${-s * 0.1} ${-s * 0.12}Z`, C.brown);
export const chilli = (s) => solid(`M0 0C${s * 0.35} ${-s * 0.1} ${s * 0.4} ${-s * 0.75} ${s * 0.12} ${-s}H${-s * 0.1}C${s * 0.02} ${-s * 0.6} ${s * 0.1} ${-s * 0.3} 0 0Z`, C.red) + line(`M0 ${-s}Q0 ${-s * 1.2} ${-s * 0.12} ${-s * 1.28}`, C.forest, 6);
export const garlic = (s) => solid(`M0 ${-s * 1.1}C${s * 0.12} ${-s * 0.7} ${s * 0.7} ${-s * 0.65} ${s * 0.6} ${-s * 0.2}Q${s * 0.4} ${s * 0.06} 0 0Q${-s * 0.4} ${s * 0.06} ${-s * 0.6} ${-s * 0.2}C${-s * 0.7} ${-s * 0.65} ${-s * 0.12} ${-s * 0.7} 0 ${-s * 1.1}Z`, C.white, { extra: [-0.2, 0.2].map((p) => line(`M0 ${-s}Q${s * p * 2} ${-s * 0.5} ${s * p} 0`, C.lilac, 4, 'opacity=".6"')).join("") });
export const walnut = (r) => solid(circle(r), C.rice) + line(`M0 ${-r * 0.9}V${r * 0.9}`, C.brown, 4) + [-1, 1].map((side) => line(`M${side * r * 0.25} ${-r * 0.6}q${side * r * 0.5} ${r * 0.2} ${side * r * 0.1} ${r * 0.5}q${side * r * 0.5} ${r * 0.1} ${-side * r * 0.05} ${r * 0.6}`, C.brown, 3.5, 'opacity=".7"')).join("");
export const greens = (s, color = C.leaf) => [-38, 38, -20, 20, 0].map((r, i) => at(0, 0, leaf(s * (0.8 + i * 0.05), i % 2 ? C.forest : color, s * 0.3), { r })).join("") + solid(`M${-s * 0.12} 0Q0 ${s * 0.16} ${s * 0.12} 0L${s * 0.05} ${-s * 0.3}H${-s * 0.05}Z`, C.mint);
export const bread = (w) => shadow(w * 0.5) + solid(`M${-w / 2} ${-w * 0.12}C${-w * 0.55} ${-w * 0.42} ${w * 0.55} ${-w * 0.42} ${w / 2} ${-w * 0.12}Q${w * 0.48} 0 0 0T${-w / 2} ${-w * 0.12}Z`, C.wood, { extra: [-0.24, 0, 0.24].map((p) => line(`M${w * p - w * 0.06} ${-w * 0.3}l${w * 0.12} ${w * 0.12}`, C.sand, 9)).join("") });

// Khung cảnh
export const hills = (list) => list.map(([y, color, bump]) => `<path d="M0 ${y}C200 ${y - bump} 380 ${y + bump * 0.5} 600 ${y - bump * 0.4}S1000 ${y - bump} 1200 ${y}V675H0Z" fill="${color}"/>`).join("");
export const cloud = (s, color = "#fff", o = 0.85) => `<path d="M${-s} 0C${-s * 1.3} ${-s * 0.5} ${-s * 0.6} ${-s * 0.75} ${-s * 0.4} ${-s * 0.5}C${-s * 0.2} ${-s} ${s * 0.5} ${-s} ${s * 0.5} ${-s * 0.45}C${s * 1.1} ${-s * 0.6} ${s * 1.2} 0 ${s * 0.9} 0Z" fill="${color}" opacity="${o}"/>`;
export const tree = (h, color) => shadow(h * 0.3, h * 0.05) + solid(`M${-h * 0.035} 0L${-h * 0.02} ${-h * 0.5}H${h * 0.02}L${h * 0.035} 0Z`, C.brown) + [[-0.18, -0.55, 0.2], [0.18, -0.57, 0.2], [0, -0.78, 0.22], [0, -0.55, 0.22]].map(([x, y, r]) => solid(circle(h * r, h * x, h * y), color)).join("");

export const document = (scene) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="9 9 ${W - 18} ${H - 18}" preserveAspectRatio="none" width="${W}" height="${H}"><defs>
<linearGradient id="lit" x1="0" x2="1" y1="0" y2=".35"><stop stop-color="#fff"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="dim" x1="0" x2="1" y1="0" y2=".45"><stop offset=".5" stop-color="#2a1608" stop-opacity="0"/><stop offset="1" stop-color="#2a1608"/></linearGradient>
<linearGradient id="floor" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#4a2a10" stop-opacity=".35"/></linearGradient>
<radialGradient id="glow"><stop stop-color="#ffe9ad" stop-opacity=".75"/><stop offset="1" stop-color="#ffe9ad" stop-opacity="0"/></radialGradient>
<filter id="soft" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="9"/></filter><filter id="blur"><feGaussianBlur stdDeviation="4"/></filter>
<filter id="hand" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="3" seed="4" result="wave"/><feDisplacementMap in="SourceGraphic" in2="wave" scale="7" xChannelSelector="R" yChannelSelector="G" result="drawn"/><feTurbulence type="fractalNoise" baseFrequency=".55 .4" numOctaves="3" seed="9"/><feColorMatrix values="0 0 0 0 .3  0 0 0 0 .2  0 0 0 0 .1  .55 .3 0 0 -.36" result="grain"/><feMerge><feMergeNode in="drawn"/><feMergeNode in="grain"/></feMerge></filter>
</defs><g filter="url(#hand)">${scene}</g></svg>`;
