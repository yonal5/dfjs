import React, {
  Fragment,
  createContext,
  createElement,
  forwardRef,
  useContext,
  useEffect
} from "react";
import { Link, NavLink } from "react-router-dom";
import { useLanguage } from "./language.js";
import { localizeProps, translate } from "./translate.js";
import { eligible } from "./online.js";

const IgnoreContext = createContext(false);
const cached = new Map();

// Wrap app-owned HTML and router links without injecting extra DOM nodes.
// Keep SVG, custom application components, and third-party components intact.
const htmlTags = new Set((
  "a abbr address article aside b blockquote button caption cite code dd " +
  "details dialog div dl dt em fieldset figcaption figure footer form " +
  "h1 h2 h3 h4 h5 h6 header i img input kbd label legend li main mark " +
  "menu nav ol optgroup option output p pre progress q s samp section " +
  "select small span strong sub summary sup table tbody td textarea tfoot th thead time tr u ul"
).split(" "));

export function localizedType(type) {
  if (
    type !== Fragment &&
    type !== Link &&
    type !== NavLink &&
    !(typeof type === "string" && htmlTags.has(type))
  ) return type;

  if (!cached.has(type)) {
    const wrapped = forwardRef(function LocalizedElement(props, ref) {
      const { language, online, store } = useLanguage();
      const parentIgnores = useContext(IgnoreContext);
      const ignores = parentIgnores ||
        props.translate === "no" ||
        props["data-i18n-ignore"] != null ||
        ["code", "pre", "kbd", "samp"].includes(type);
      const needed = new Set();
      const resolve = value => {
        const local = translate(value, language);
        if (local !== value || language !== "si" || !online || !eligible(value)) return local;
        const plain = value.trim();
        const known = store?.get(plain);
        if (known !== undefined) return value.match(/^\s*/)[0] + known + value.match(/\s*$/)[0];
        needed.add(plain);
        return value;
      };
      const next = localizeProps(type, props, language, ignores, resolve);
      useEffect(() => {
        if (online && language === "si" && !ignores && needed.size) store?.enqueue(needed);
      });
      const actualProps = type === Fragment
        ? { children: next.children }
        : { ...next, ...(ref == null ? {} : { ref }) };
      const element = createElement(type, actualProps);
      return ignores && !parentIgnores
        ? createElement(IgnoreContext.Provider, { value: true }, element)
        : element;
    });

    wrapped.displayName =
      "ScoutLocalized(" + (typeof type === "string" ? type : type === Fragment ? "Fragment" : "Link") + ")";
    cached.set(type, wrapped);
  }

  return cached.get(type);
}
