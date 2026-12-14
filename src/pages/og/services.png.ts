import type { APIRoute } from 'astro';
import { renderServicesOgImage } from '../../data/og';

export const GET: APIRoute = async () =>
	new Response(new Uint8Array(await renderServicesOgImage('en')), {
		headers: { 'Content-Type': 'image/png' },
	});
