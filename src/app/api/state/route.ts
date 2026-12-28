import { NextResponse } from 'next/server';
import { isChecklistState } from '@/lib/checklist-state';
import { getSupabase } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

const noStoreHeaders = {
  'Cache-Control': 'no-store, no-cache, must-revalidate',
};

export async function GET() {
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('app_state')
      .select('data')
      .eq('id', 1)
      .maybeSingle();

    if (error) throw error;

    const stored = data?.data ?? null;
    if (stored !== null && !isChecklistState(stored)) {
      throw new Error('Estado salvo no banco está em formato inválido');
    }

    return NextResponse.json({ data: stored }, { headers: noStoreHeaders });
  } catch (err) {
    console.error('GET /api/state error', err);
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      { ok: false, error: message },
      { status: 500, headers: noStoreHeaders }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const data = body?.data;

    if (!isChecklistState(data)) {
      return NextResponse.json(
        { ok: false, error: 'Estado inválido; nada foi gravado' },
        { status: 400, headers: noStoreHeaders }
      );
    }

    const supabase = getSupabase();
    const { error } = await supabase
      .from('app_state')
      .upsert({ id: 1, data, updated_at: new Date().toISOString() });

    if (error) throw error;
    return NextResponse.json({ ok: true }, { headers: noStoreHeaders });
  } catch (err) {
    console.error('POST /api/state error', err);
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      { ok: false, error: message },
      { status: 500, headers: noStoreHeaders }
    );
  }
}
