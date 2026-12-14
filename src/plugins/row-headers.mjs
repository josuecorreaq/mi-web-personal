// Markdown has no syntax for row headers, so a comparison table would reach screen readers as plain
// cells. A table whose top-left header cell is empty reads as one with a label per row: this hast
// plugin for Sätteri, Astro's Markdown processor, turns the first cell of each body row into
// <th scope="row"> and marks the column headers with scope="col".

/** @typedef {import('hast').Element} Element */
/** @typedef {import('hast').ElementContent} ElementContent */

/** @type {(node: ElementContent, tagName: string) => node is Element} */
const isElement = (node, tagName) => node.type === 'element' && node.tagName === tagName;

/** @param {Element} node @param {string} tagName */
const childElements = (node, tagName) =>
	node.children.filter(/** @returns {child is Element} */ (child) => isElement(child, tagName));

/** @param {Element} node */
const isEmpty = (node) => node.children.every((child) => child.type === 'text' && child.value.trim() === '');

/** @type {(cell: Element, tagName: string, scope: string) => Element} */
const withScope = (cell, tagName, scope) => ({
	...cell,
	tagName,
	properties: { ...cell.properties, scope },
});

/** @type {(row: Element, mapCells: (cells: Element[]) => Element[]) => Element} */
const mapRow = (row, mapCells) => {
	const cells = mapCells(childElements(row, row.children.some((c) => isElement(c, 'th')) ? 'th' : 'td'));
	let next = 0;

	return {
		...row,
		children: row.children.map((child) =>
			child.type === 'element' && (child.tagName === 'td' || child.tagName === 'th') ? cells[next++] : child,
		),
	};
};

// The visitor hands over Sätteri's own node objects, which can't be cloned or spread safely, so the
// table is copied into plain hast first.
/** @param {any} node @returns {any} */
const toPlain = (node) =>
	node.type === 'element'
		? {
				type: 'element',
				tagName: node.tagName,
				properties: { ...node.properties },
				children: node.children.map(toPlain),
			}
		: node.type === 'text'
			? { type: 'text', value: node.value }
			: { type: node.type, value: node.value };

/** @param {Element} table @returns {Element | undefined} */
const withRowHeaders = (table) => {
	const [head] = childElements(table, 'thead');
	const [headRow] = head ? childElements(head, 'tr') : [];
	const [corner] = headRow ? childElements(headRow, 'th') : [];

	if (!corner || !isEmpty(corner)) return undefined;

	return {
		...table,
		children: table.children.map((section) => {
			if (isElement(section, 'thead')) {
				return {
					...section,
					children: section.children.map((row) =>
						isElement(row, 'tr')
							? mapRow(row, (cells) => cells.map((cell, index) => (index === 0 ? cell : withScope(cell, 'th', 'col'))))
							: row,
					),
				};
			}

			if (isElement(section, 'tbody')) {
				return {
					...section,
					children: section.children.map((row) =>
						isElement(row, 'tr')
							? mapRow(row, (cells) => cells.map((cell, index) => (index === 0 ? withScope(cell, 'th', 'row') : cell)))
							: row,
					),
				};
			}

			return section;
		}),
	};
};

export default {
	name: 'row-headers',
	element: {
		filter: ['table'],
		visit(table, ctx) {
			const next = withRowHeaders(/** @type {Element} */ (toPlain(table)));
			if (next) ctx.replaceNode(table, next);
		},
	},
};
