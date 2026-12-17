import { jsx as baseJsx, jsxs as baseJsxs, Fragment } from "react/jsx-runtime";
import { localizedType } from "./runtime.js";

export { Fragment };
export const jsx = (type, props, key) => baseJsx(localizedType(type), props, key);
export const jsxs = (type, props, key) => baseJsxs(localizedType(type), props, key);
