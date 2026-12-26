import { Contact } from "./contact";
import { Journey } from "./journey";
import { About, Experience, Expertise, Impact, Work } from "./sections";

export function Home() {
  return <main><Journey /><Work /><Expertise /><About /><Impact /><Experience /><Contact /></main>;
}
