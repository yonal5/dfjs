import { jsxDEV as baseJsxDEV, Fragment } from "react/jsx-dev-runtime";
import { localizedType } from "./runtime.js";

export { Fragment };
export const jsxDEV = (type, props, key, ...rest) =>
  baseJsxDEV(localizedType(type), props, key, ...rest);
