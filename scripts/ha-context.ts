/** Print the home description the integration sends to the model: npx tsx scripts/ha-context.ts */
import { connectWs, readCredentials } from "./ha-client";

const ws = await connectWs(readCredentials().token);
const result = await ws.send<{ context: string; entities: number }>({ type: "openui/context" });
console.log(`${result.entities} entities\n\n${result.context}`);
ws.close();
