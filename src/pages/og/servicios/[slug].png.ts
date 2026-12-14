import type { APIRoute } from 'astro';
import { renderServiceOgImage } from '../../../data/og';
import { getServiceStaticPaths, type Service } from '../../../data/services';

export const getStaticPaths = () => getServiceStaticPaths('es');

export const GET: APIRoute<{ service: Service }> = async ({ props }) =>
	new Response(new Uint8Array(await renderServiceOgImage('es', props.service)), {
		headers: { 'Content-Type': 'image/png' },
	});
