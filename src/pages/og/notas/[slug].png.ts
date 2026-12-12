import type { APIRoute } from 'astro';
import { getNoteStaticPaths, type Note } from '../../../data/notes';
import { renderNoteOgImage } from '../../../data/og';

export const getStaticPaths = () => getNoteStaticPaths('es');

export const GET: APIRoute<{ note: Note }> = async ({ props }) =>
	new Response(new Uint8Array(await renderNoteOgImage(props.note)), {
		headers: { 'Content-Type': 'image/png' },
	});
