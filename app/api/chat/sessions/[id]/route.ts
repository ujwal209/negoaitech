// @ts-nocheck
import { getSupabaseAdmin } from '@/lib/supabase/index';
import { createClient } from '@/lib/supabase/server';

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const cookieClient = await createClient();
    const { data: { user } } = await cookieClient.auth.getUser();
    if (!user) {
      return new Response("Unauthorized", { status: 401 });
    }

    const { id: sessionId } = await params;
    const adminClient = getSupabaseAdmin();
    
    // Verify session belongs to user
    const { data: session } = await adminClient
      .from('chat_sessions')
      .select('user_id')
      .eq('id', sessionId)
      .single();

    if (!session || session.user_id !== user.id) {
      return new Response("Forbidden", { status: 403 });
    }

    // Delete messages first (if not handled by cascade)
    await adminClient
      .from('chat_messages')
      .delete()
      .eq('session_id', sessionId);

    // Delete session
    const { error } = await adminClient
      .from('chat_sessions')
      .delete()
      .eq('id', sessionId);

    if (error) throw error;

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const cookieClient = await createClient();
    const { data: { user } } = await cookieClient.auth.getUser();
    if (!user) {
      return new Response("Unauthorized", { status: 401 });
    }

    const { id: sessionId } = await params;
    const { title } = await req.json();
    const adminClient = getSupabaseAdmin();
    
    // Verify session belongs to user
    const { data: session } = await adminClient
      .from('chat_sessions')
      .select('user_id')
      .eq('id', sessionId)
      .single();

    if (!session || session.user_id !== user.id) {
      return new Response("Forbidden", { status: 403 });
    }

    // Update session title
    const { error } = await adminClient
      .from('chat_sessions')
      .update({ title })
      .eq('id', sessionId);

    if (error) throw error;

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}
