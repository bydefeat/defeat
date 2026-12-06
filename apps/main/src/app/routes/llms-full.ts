import { llmsFullTxt, textResponse } from "~/lib/llms";

export const loader = () => textResponse(llmsFullTxt());
