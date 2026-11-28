// Fills editable spots in a static HTML fragment (content/home-main.html) from data:
//   data-tjs="key"              element's content becomes the text value
//   data-tjs-src="key"          <img> src
//   data-tjs-href="key"         link href
//   data-tjs-bg="key"           data-background (template background images)
//   data-tjs-link="title,link"  content becomes the title, wrapped in <a href=link> when there is a link
//   <!-- tjs:repeat key --> … <!-- tjs:end key -->
//                               the first element marked data-tjs-item is repeated once per
//                               row of data[key]; inside it, keys are written "item.<field>".
// A value that is empty or missing leaves the template's own content in place, so the
// page looks as designed until something is entered in the admin.

function escapeHtml(text) {
  return String(text).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

const filled = (v) => v !== undefined && v !== null && String(v).trim() !== "";

// Index just past the element that opens at `start`, matching nested tags of the same name.
function elementEnd(html, start) {
  const tag = /^<([a-zA-Z0-9]+)/.exec(html.slice(start))[1];
  const re = new RegExp(`<${tag}\\b|</${tag}>`, "g");
  re.lastIndex = start;
  let depth = 0;
  let m;
  while ((m = re.exec(html))) {
    depth += m[0][1] === "/" ? -1 : 1;
    if (depth === 0) return m.index + m[0].length;
  }
  return -1;
}

// Replaces the content of each element carrying `attr="…"` (attr value passed to `content`).
function replaceContents(html, attr, content) {
  const re = new RegExp(`<[a-zA-Z0-9]+\\b[^>]*\\s${attr}="([^"]+)"[^>]*>`, "g");
  let out = "";
  let last = 0;
  let m;
  while ((m = re.exec(html))) {
    const value = content(m[1]);
    if (value === null) continue;
    const end = elementEnd(html, m.index);
    if (end < 0) continue;
    const close = html.lastIndexOf("</", end - 1);
    out += html.slice(last, m.index + m[0].length) + value;
    last = close;
    re.lastIndex = close;
  }
  return out + html.slice(last);
}

function setAttr(html, marker, attr, get) {
  return html.replace(new RegExp(`<[^>]*\\s${marker}="([^"]+)"[^>]*>`, "g"), (tag, key) => {
    const v = get(key);
    if (!filled(v)) return tag;
    return tag.replace(new RegExp(`\\s${attr}="[^"]*"`), ` ${attr}="${escapeHtml(v)}"`);
  });
}

function fillValues(html, get) {
  html = setAttr(html, "data-tjs-src", "src", get);
  html = setAttr(html, "data-tjs-href", "href", get);
  html = setAttr(html, "data-tjs-bg", "data-background", get);
  html = replaceContents(html, "data-tjs", (key) => (filled(get(key)) ? escapeHtml(get(key)) : null));
  html = replaceContents(html, "data-tjs-link", (keys) => {
    const [titleKey, linkKey] = keys.split(",");
    const title = get(titleKey);
    if (!filled(title)) return null;
    const link = get(linkKey);
    return filled(link) ? `<a href="${escapeHtml(link)}">${escapeHtml(title)}</a>` : escapeHtml(title);
  });
  return html;
}

export function fillSlots(html, data) {
  html = html.replace(/<!-- tjs:repeat (\w+) -->([\s\S]*?)<!-- tjs:end \1 -->/g, (block, key, body) => {
    const rows = data[key];
    const at = body.indexOf("data-tjs-item");
    if (!Array.isArray(rows) || !rows.length || at < 0) return body;
    const start = body.lastIndexOf("<", at);
    const end = elementEnd(body, start);
    if (end < 0) return body;
    const template = body.slice(start, end);
    return rows.map((row) => fillValues(template, (k) => (k.startsWith("item.") ? row[k.slice(5)] : data[k]))).join("\n");
  });
  return fillValues(html, (k) => data[k]);
}
