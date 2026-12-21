import type { APIRoute } from 'astro';
import { renderDemoOgImage } from '../../../data/og';

export const GET: APIRoute = async () =>
	new Response(new Uint8Array(await renderDemoOgImage('en')), {
		headers: { 'Content-Type': 'image/png' },
	});
