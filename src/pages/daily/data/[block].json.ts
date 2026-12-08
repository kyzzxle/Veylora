/**
 * /daily/data/<n>.json: DAILY_BLOCK days of the daily challenge (see
 * src/data/daily.ts). The challenge page fetches only the file holding today.
 */
import type { APIRoute } from 'astro';
import { DAILY_BLOCKS, dailyBlock } from '../../../data/daily';

export function getStaticPaths() {
  return Array.from({ length: DAILY_BLOCKS }, (_, b) => ({ params: { block: String(b) } }));
}

export const GET: APIRoute = ({ params }) =>
  new Response(JSON.stringify(dailyBlock(Number(params.block))), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
