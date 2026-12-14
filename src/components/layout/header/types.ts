export interface NavItem {
	id: string;
	label: string;
	href: string;
	scrollTarget?: string;
	/** The page sits inside this section (a case study inside the projects), so the nav marks it. */
	current?: boolean;
	/** Pages under this item (the service pages); rendered in the server HTML as a nested list. */
	children?: NavChild[];
}

export interface NavChild {
	label: string;
	/** The service this page presents, sent with the click so each language counts the same service. */
	service?: string;
	/** A line under the label saying what the page is for. */
	description?: string;
	href: string;
	/** This is the page being read. */
	current?: boolean;
}
