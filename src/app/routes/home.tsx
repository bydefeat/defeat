import { pageMeta } from "~/config/site";
import { Hero } from "~/features/home/components/hero";

export const meta = () => pageMeta();

export default function Home() {
  return <Hero />;
}
