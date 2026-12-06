import { pageMeta } from "~/config/site";
import { LightGrid } from "~/features/light-grid/light-grid";

export const meta = () => pageMeta();

export default function Home() {
  return <LightGrid />;
}
