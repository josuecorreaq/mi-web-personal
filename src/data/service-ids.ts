// Kept apart from services.ts so the content schema can use the ids without loading the note
// collection that services.ts reaches through notes.ts.
export const serviceIds = ['custom-software', 'loan-collections', 'api-development', 'web-pages'] as const;
export type ServiceId = (typeof serviceIds)[number];
