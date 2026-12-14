import type { APIRoute } from 'astro';
import { renderServiceOgImage } from '../../../data/og';
import { getServiceStaticPaths, type Service } from '../../../data/services';

export const getStaticPaths = () => getServiceStaticPaths('en');

export const GET: APIRoute<{ service: Service }> = async ({ props }) =>
	new Response(new Uint8Array(await renderServiceOgImage('en', props.service)), {
		headers: { 'Content-Type': 'image/png' },
	});
