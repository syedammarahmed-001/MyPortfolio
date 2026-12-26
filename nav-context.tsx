"use client";
import { createContext, useContext, type ComponentProps } from "react";

// Pages use <Go to="work/slug">, <Go to="#about"> or <Go to="resume">.
// The live site turns these into real URLs; the single-file preview turns them into hashes.
export type Resolve = (to: string) => string;
export const urlFor: Resolve = (to) => (to.startsWith("#") ? `/${to}` : `/${to}`);
const NavContext = createContext<Resolve>(urlFor);
export const NavProvider = NavContext.Provider;
export const PreviewContext = createContext(false); // true only in the single-file preview
export const usePreview = () => useContext(PreviewContext);

export function Go({ to, ...rest }: { to: string } & Omit<ComponentProps<"a">, "href">) {
  const resolve = useContext(NavContext);
  return <a href={resolve(to)} {...rest} />;
}
