import { ChatGroq } from "@langchain/groq";
import { StateGraph, MessagesAnnotation, START, END } from "@langchain/langgraph";
import { ToolNode } from "@langchain/langgraph/prebuilt";
import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { getSupabaseAdmin } from "@/lib/supabase";
import { tavily } from "@tavily/core";

export const getAgent = (userId: string) => {
  const adminClient = getSupabaseAdmin();
  const tvly = tavily({ apiKey: process.env.TAVILY_API_KEY });

  const searchInventory = tool(
    async ({ query }) => {
      let dbQuery = adminClient
        .from('inventory')
        .select('*, product:products(*)')
        .eq('vendor_id', userId);
      
      if (query) {
        const { data: products } = await adminClient
          .from('products')
          .select('id')
          .eq('vendor_id', userId)
          .ilike('name', `%${query}%`);
        
        if (products && products.length > 0) {
          dbQuery = dbQuery.in('product_id', products.map((p: any) => p.id));
        }
      }

      const { data, error } = await dbQuery.order('last_restocked_at', { ascending: false });
      if (error) return "Error fetching inventory: " + error.message;
      return JSON.stringify(data);
    },
    {
      name: "searchInventory",
      description: "Search and retrieve the vendor's current inventory stock levels and products.",
      schema: z.object({
        query: z.string().optional().describe('Optional filter by product name.'),
      }),
    }
  );

  const viewExtractionHistory = tool(
    async ({ limit }) => {
      const { data, error } = await adminClient
        .from('bill_extractions')
        .select('*')
        .eq('vendor_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit || 10);
      
      if (error) return "Error fetching extraction history: " + error.message;
      return JSON.stringify(data);
    },
    {
      name: "viewExtractionHistory",
      description: "View history of AI bill extractions.",
      schema: z.object({
        limit: z.number().optional().default(10),
      }),
    }
  );

  const searchWeb = tool(
    async ({ query }) => {
      try {
        const res = await tvly.search(query, { maxResults: 5 });
        return JSON.stringify(res.results);
      } catch (e: any) {
        return "Failed to search the web: " + e.message;
      }
    },
    {
      name: "searchWeb",
      description: "Search the web for real-time information.",
      schema: z.object({
        query: z.string(),
      }),
    }
  );

  const tools = [searchInventory, viewExtractionHistory, searchWeb];
  const toolNode = new ToolNode(tools);

  const model = new ChatGroq({
    model: "llama-3.1-8b-instant",
    apiKey: process.env.GROQ_API_KEY,
    temperature: 0.1,
  }).bindTools(tools);

  function shouldContinue(state: typeof MessagesAnnotation.State) {
    const lastMessage = state.messages[state.messages.length - 1];
    // @ts-ignore
    if (lastMessage.tool_calls?.length) {
      return "tools";
    }
    return END;
  }

  async function callModel(state: typeof MessagesAnnotation.State) {
    const response = await model.invoke([
      {
        role: "system",
        content: "You are Nego AI, a professional business analyst for vendors on the Nego Portal. Your goal is to provide data-driven insights using the provided tools. Be professional, concise, and focused on inventory and market data. Use Indian Rupee (₹) for currency."
      },
      ...state.messages
    ]);
    return { messages: [response] };
  }

  const workflow = new StateGraph(MessagesAnnotation)
    .addNode("agent", callModel)
    .addNode("tools", toolNode)
    .addEdge(START, "agent")
    .addConditionalEdges("agent", shouldContinue)
    .addEdge("tools", "agent");

  return workflow.compile();
};
