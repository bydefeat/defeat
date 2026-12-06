import { llmsTxt, textResponse } from "~/lib/llms";

export const loader = () => textResponse(llmsTxt());
