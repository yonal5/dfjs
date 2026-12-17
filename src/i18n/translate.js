import { sinhala } from "./dictionary.js";

const normalize = value => value.trim().replace(/\s+/g, " ").toLowerCase();
const lookup = new Map(
  Object.entries(sinhala).map(([key, value]) => [normalize(key), value])
);


// Translate only recognised UI patterns; preserve the number or identifier.
const countLabels = new Map([
  ["schools", "පාසල්"],
  ["participants", "සහභාගිවන්නන්"],
  ["scouts", "බාලදක්ෂයන්"],
  ["leaders", "නායකයන්"],
  ["events", "ඉසව්"],
  ["records", "වාර්තා"],
  ["saved records", "සුරැකි වාර්තා"],
  ["score records", "ලකුණු වාර්තා"],
  ["score entries", "ලකුණු වාර්තා"],
  ["ranked schools", "ශ්‍රේණිගත පාසල්"],
  ["recent actions", "මෑත ක්‍රියා"],
  ["points", "ලකුණු"],
  ["pts", "ලකුණු"],
  ["notifications", "දැනුම්දීම්"],
  ["messages", "පණිවිඩ"],
  ["minutes", "මිනිත්තු"],
  ["seconds", "තත්පර"],
  ["passes", "අවසරපත්"],
  ["certificates", "සහතික"],
  ["entries", "වාර්තා"]
]);
function translatePattern(text) {
  let match = text.match(/^([\d,.]+)\s+([a-z ]+)$/i);
  if (match) {
    const label = countLabels.get(match[2].toLowerCase());
    if (label) return match[1] + " " + label;
  }
  match = text.match(/^(Scout|Leader|Checkpoint)\s+(\d+)$/i);
  if (match) return lookup.get(normalize(match[1])) + " " + match[2];
  match = text.match(/^(\d+) of 4 required documents completed\.$/);
  if (match) return "අවශ්‍ය ලේඛන 4න් " + match[1] + "ක් සම්පූර්ණයි.";
  match = text.match(/^Exactly (\d+) scouts are required\. Currently registered: (\d+)\.$/);
  if (match) return "බාලදක්ෂයන් " + match[1] + " දෙනෙකු අවශ්‍යයි. දැනට ලියාපදිංචි කර ඇති සංඛ්‍යාව: " + match[2] + ".";
  match = text.match(/^(\d+) records synchronised\.$/);
  if (match) return "වාර්තා " + match[1] + "ක් සමමුහුර්ත විය.";
  match = text.match(/^(\d+) records could not be uploaded\.$/);
  if (match) return "වාර්තා " + match[1] + "ක් උඩුගත කළ නොහැකි විය.";
  match = text.match(/^(\d+) passes issued\. (\d+) schools skipped\.$/);
  if (match) return "අවසරපත් " + match[1] + "ක් නිකුත් කළ අතර පාසල් " + match[2] + "ක් මඟහැර ඇත.";
  match = text.match(/^Announcement saved for (\d+) recipients\. Push sent to (\d+) devices\.$/);
  if (match) return "ලබන්නන් " + match[1] + " දෙනෙකු සඳහා නිවේදනය සුරැකිණි. උපාංග " + match[2] + "කට ක්ෂණික දැනුම්දීම යවා ඇත.";
  return undefined;
}

export function translate(value, language = "en") {
  if (language !== "si" || typeof value !== "string" || !value.trim()) {
    return value;
  }

  // Exact UI phrase matching only. Never send or rewrite record data.
  const translated = lookup.get(normalize(value)) ?? translatePattern(value.trim());
  if (translated === undefined) return value;

  const leading = value.match(/^\s*/)[0];
  const trailing = value.match(/\s*$/)[0];
  return leading + translated + trailing;
}

export function translatedChildren(children, language, resolve = value => translate(value, language)) {
  if (Array.isArray(children)) {
    const full = textOnly(children);
    if (full !== null && full.trim()) {
      const translated = resolve(full);
      if (translated !== full) return translated;
    }
    return children.map(child => translatedChildren(child, language, resolve));
  }
  return resolve(children);
}

function textOnly(children) {
  if (typeof children === "string" || typeof children === "number") {
    return String(children);
  }
  if (children == null || typeof children === "boolean") return "";
  if (Array.isArray(children)) {
    const parts = children.map(textOnly);
    return parts.includes(null) ? null : parts.join("");
  }
  return null;
}

// Preserve the original option value even on older pages whose <option>
// implicitly uses its English text as the form value.
export function localizeProps(tag, props, language, ignored = false, resolve = value => translate(value, language)) {
  if (
    ignored ||
    language !== "si" ||
    props.translate === "no" ||
    props["data-i18n-ignore"] != null ||
    props.dangerouslySetInnerHTML
  ) return props;

  const result = { ...props };

  for (const attr of ["title", "placeholder", "aria-label", "aria-description", "alt", "label"]) {
    if (typeof props[attr] === "string") {
      result[attr] = resolve(props[attr]);
    }
  }

  // Do not change editable text values or literal source/code.
  if (!["textarea", "script", "style", "code", "pre", "kbd", "samp", "input"].includes(tag)) {
    const localized = translatedChildren(props.children, language, resolve);
    if (tag === "option" && props.value == null) {
      const original = textOnly(props.children);
      if (original === null) return props;
      // HTML uses condensed ASCII whitespace for implicit option values.
      if (textOnly(localized) !== original) {
        result.value = original.replace(/[\t\n\f\r ]+/g, " ").trim();
      }
    }
    result.children = localized;
  }

  return result;
}
