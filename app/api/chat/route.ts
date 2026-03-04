import { getAgent } from '@/lib/ai/agent';
import { HumanMessage, AIMessage, SystemMessage } from "@langchain/core/messages";
import { getSupabaseAdmin } from '@/lib/supabase';
import { createClient } from '@/lib/supabase/server';

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export async function POST(req: Request) {
  try {
    const { messages, id: sessionId } = await req.json();

    const cookieClient = await createClient();
    const { data: { user } } = await cookieClient.auth.getUser();
    if (!user) {
      return new Response("Unauthorized", { status: 401 });
    }

    const adminClient = getSupabaseAdmin();

    // Ensure session exists
    if (sessionId) {
      const { data: sessionExists } = await adminClient.from('chat_sessions').select('id').eq('id', sessionId).single();
      if (!sessionExists) {
        await adminClient.from('chat_sessions').insert({
          id: sessionId,
          user_id: user.id,
          title: messages[0]?.content?.substring(0, 50) || 'New Conversation'
        });
      }
    }

    // Store the user message in DB
    const lastMessage = messages[messages.length - 1];
    if (sessionId && lastMessage.role === 'user') {
      await adminClient.from('chat_messages').insert({
        session_id: sessionId,
        role: 'user',
        content: lastMessage.content
      });
    }

    const agent = getAgent(user.id);
    
    // Convert messages to LangChain format
    const langChainMessages = messages.map((m: any) => {
      if (m.role === 'user') return new HumanMessage(m.content);
      if (m.role === 'assistant') return new AIMessage(m.content);
      if (m.role === 'system') return new SystemMessage(m.content);
      return new HumanMessage(m.content);
    });

    const result = await agent.invoke({
      messages: langChainMessages
    });

    const lastResult = result.messages[result.messages.length - 1];
    let outputText = typeof lastResult.content === 'string' ? lastResult.content : JSON.stringify(lastResult.content);

    // Store the assistant message in DB
    if (sessionId && outputText) {
      await adminClient.from('chat_messages').insert({
        session_id: sessionId,
        role: 'assistant',
        content: outputText
      });
    }

    return new Response(JSON.stringify({ text: outputText }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  } catch (err: any) {
    console.error("Chat API Error:", err);
    return new Response(JSON.stringify({ error: err.message || "Internal server error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}
