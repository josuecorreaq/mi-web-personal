import type { Locale } from './config';
import type { Project } from '../data/projects';
import type { LinkTarget, ServiceId } from '../data/services';

/** Copy that may carry inline links to other pages of the site, resolved when the page renders. */
export type RichText = string | readonly (string | { readonly label: string; readonly to: LinkTarget })[];

/** One service page. The rows render in order; each one may open with prose, list labelled items, cite case studies and close with prose. */
export interface ServicePageCopy {
	/** Short name for the nav, the breadcrumbs and the footer. */
	readonly name: string;
	/** One line under the name in the header's services menu: what the service is for. */
	readonly tagline: string;
	/** Anchor of the link a case study gives to this page. */
	readonly projectLink?: string;
	readonly meta: { readonly title: string; readonly description: string };
	readonly hero: { readonly title: string; readonly lead: string; readonly cta: string };
	readonly sections: readonly {
		readonly id: string;
		readonly title: string;
		readonly intro?: RichText;
		readonly items?: readonly { readonly label: string; readonly value: RichText }[];
		/** What the page sells at a published price, with the contact button right under it. */
		readonly plans?: readonly {
			readonly name: string;
			readonly value: string;
			readonly price: string;
			readonly time?: string;
		}[];
		readonly plansNote?: string;
		readonly projects?: readonly { readonly project: Project['id']; readonly text: string }[];
		readonly body?: RichText;
	}[];
	readonly faq: readonly {
		readonly question: string;
		/** Plain text: it also goes into the FAQPage schema. */
		readonly answer: string;
		/** A closing pointer shown on the page only. */
		readonly more?: RichText;
	}[];
	readonly cta: { readonly title: string; readonly copy: string; readonly action: string };
	readonly schema: {
		readonly name: string;
		readonly serviceType: string;
		readonly description: string;
		readonly audience?: string;
		/** Published starting prices, the same ones the page shows. */
		readonly offers?: readonly { readonly name: string; readonly minPrice: number; readonly currency: 'PEN' | 'USD' }[];
	};
}

/** Service pages by language; a language shows them once it has its copy here. */
export const servicePages: Partial<Record<Locale, Record<ServiceId, ServicePageCopy>>> = {
	es: {
		'custom-software': {
			name: 'Software a medida',
			tagline: 'Sistemas internos para tus operaciones',
			meta: {
				title: 'Desarrollo de software a medida en Perú | Josué Correa',
				description:
					'Desarrollo de software a medida en Piura y todo Perú. Sistemas web de gestión con tus datos en un solo lugar, permisos por rol y reportes que salen solos.',
			},
			hero: {
				title: 'Desarrollo de software a medida para empresas en Piura y todo Perú',
				lead: 'Construyo software a medida para tu proceso, no al revés. Un sistema web de gestión que reemplaza el Excel, los correos y los mensajes sueltos, con fecha y responsable en cada registro.',
				cta: 'Cuéntame tu proyecto',
			},
			sections: [
				{
					id: 'cuando-conviene',
					title: 'Cuándo te conviene un sistema a medida',
					intro: 'Si alguno de estos casos te suena, tu operación ya superó a las hojas de cálculo.',
					items: [
						{
							label: 'Excel como sistema',
							value: 'La operación depende de archivos que se copian, se pisan y nadie sabe cuál es la versión buena.',
						},
						{
							label: 'Aprobaciones por chat',
							value: 'Las autorizaciones llegan por WhatsApp o correo, y después no queda registro de quién aprobó qué ni cuándo.',
						},
						{
							label: 'Reportes a mano',
							value: 'Cada cierre de mes alguien arma los reportes copiando datos de varios lados.',
						},
						{
							label: 'Datos escritos dos veces',
							value: 'Los mismos datos se cargan en programas distintos porque no se comunican.',
						},
					],
					body: 'Un sistema a medida reúne los datos en un solo lugar, con reglas que se aplican siempre igual.',
				},
				{
					id: 'que-incluye',
					title: 'Qué incluye un sistema a medida',
					items: [
						{
							label: 'Registros con fecha y responsable',
							value: 'Cada operación queda guardada con quién la hizo y cuándo.',
						},
						{
							label: 'Permisos por rol',
							value: 'Cada persona ve y hace solo lo que le corresponde, validado en el servidor.',
						},
						{ label: 'Historial consultable', value: 'Puedes revisar qué cambió, quién lo cambió y cuándo.' },
						{
							label: 'Reportes y PDFs',
							value: 'Constancias y reportes generados desde los datos del sistema, sin armarlos a mano.',
						},
						{
							label: 'Panel web',
							value: 'Una interfaz en React que tu equipo usa desde el navegador, sin instalar nada.',
						},
					],
				},
				{
					id: 'que-construyo',
					title: 'Qué sistemas construyo',
					items: [
						{
							label: 'Operación interna',
							value: 'Registros diarios, aprobaciones y seguimiento de tareas que hoy viven en Excel, correo o WhatsApp.',
						},
						{
							label: 'Pagos y desembolsos',
							value: 'Registro, validación y aprobación de pagos con historial de quién hizo qué.',
						},
						{
							label: 'Créditos y cobranzas',
							value: [
								'El ciclo completo de un préstamo, con su propia página de ',
								{ label: 'sistema de cobranzas y créditos', to: { service: 'loan-collections' } },
								'.',
							],
						},
						{
							label: 'Reportes y documentos',
							value: 'Reportes, constancias y PDFs que salen de los datos del sistema.',
						},
					],
					body: [
						'Si tu sistema necesita conectarse con otros que ya usas, lo resuelvo con una API; lo explico en ',
						{ label: 'APIs e integraciones', to: { service: 'api-development' } },
						'.',
					],
				},
				{
					id: 'de-excel-a-sistema',
					title: 'De Excel a un sistema web sin parar la operación',
					body: [
						'No hace falta apagar el Excel un viernes y encender el sistema el lunes. Convierto las reglas que hoy viven en fórmulas y en la cabeza de tu equipo en validaciones del sistema, y migro los datos por etapas, un flujo a la vez, con la hoja como respaldo mientras la operación sigue. Lo cuento con detalle en ',
						{
							label: 'Migrar de Excel a un sistema web sin parar la operación',
							to: { note: 'migrar-de-excel-a-sistema-web' },
						},
						'.',
					],
				},
				{
					id: 'como-lo-construyo',
					title: 'Cómo lo construyo para que crezca sin romperse',
					body: [
						'Separo el sistema por dominios del negocio, cada uno con sus propias reglas, y protejo esas fronteras con pruebas automatizadas. Así puedo agregar un módulo nuevo o cambiar uno existente sin romper el resto. Uso Laravel, PHP y MySQL en el backend y React en el frontend. La arquitectura está explicada en ',
						{ label: 'Monolito modular en Laravel', to: { note: 'monolito-modular-laravel' } },
						'.',
					],
				},
				{
					id: 'sistemas-construidos',
					title: 'Sistemas que ya construí',
					projects: [
						{
							project: 'financial-disbursement-management',
							text: 'En producción en una entidad del sector financiero. Redujo un 50 % los pasos manuales al validar pagos, con 147 endpoints REST y 21 suites de pruebas.',
						},
						{
							project: 'credit-management-platform',
							text: 'En producción en la misma entidad. Trece dominios de negocio, acceso por usuario, rol y sede, y 115 tests que vigilan las fronteras entre módulos.',
						},
					],
				},
				{
					id: 'a-medida-o-ya-hecho',
					title: '¿Sistema a medida o software ya hecho?',
					body: 'Si un software existente cubre tu proceso, suele ser más barato empezar por ahí. Un sistema a medida conviene cuando tus reglas no encajan en ese software, cuando necesitas conectar varios sistemas o cuando dependes de hojas de cálculo que ya no alcanzan. En la primera conversación te digo con franqueza cuál de los dos te conviene.',
				},
			],
			faq: [
				{
					question: '¿Qué es el desarrollo de software a medida?',
					answer:
						'Es construir un sistema pensado para el proceso de tu empresa, en lugar de adaptar tu proceso a un programa genérico. Hace lo que tu operación necesita, con tus reglas, tus roles y tus reportes, y el código queda a tu nombre.',
				},
				{
					question: '¿Puedo empezar por una parte del sistema?',
					answer:
						'Sí. La propuesta divide el sistema en etapas, y la primera puede ser el módulo que hoy te causa más problemas. En cada entrega ves el avance funcionando.',
				},
				{
					question: '¿Cuánto cuesta un sistema a medida?',
					answer:
						'Depende del alcance, es decir de cuántos módulos, roles y reportes tenga y con qué sistemas se integre. Después de una primera conversación te envío una propuesta con el alcance, las etapas y el costo de cada una.',
				},
			],
			cta: {
				title: '¿Tienes un proceso que ordenar?',
				copy: 'Cuéntame cómo funciona hoy y te envío una propuesta.',
				action: 'Cuéntame tu proyecto',
			},
			schema: {
				name: 'Desarrollo de software a medida',
				serviceType: 'Desarrollo de software a medida',
				description:
					'Sistemas web de gestión hechos a la medida del proceso de cada empresa, con permisos por rol, historial y reportes.',
			},
		},
		'loan-collections': {
			name: 'Sistema de cobranzas y créditos',
			tagline: 'Cartera, pagos y moras en un solo lugar',
			projectLink: 'Sistema de cobranzas y créditos a medida',
			meta: {
				title: 'Sistema de préstamos y cobranzas a medida | Josué Correa',
				description:
					'Software de cobranza y créditos a medida. Solicitudes, evaluación, cronogramas, pagos y mora en un solo sistema, con permisos por rol y por sede.',
			},
			hero: {
				title: 'Sistema de cobranzas y créditos a medida para financieras y empresas que prestan',
				lead: 'Construyo el sistema de créditos y cobranza que lleva cada préstamo desde la solicitud hasta el último pago, con permisos por rol y por sede. Ya construí dos así y los dos están en producción en una entidad del sector financiero.',
				cta: 'Cuéntame cómo gestionas tu cartera hoy',
			},
			sections: [
				{
					id: 'cartera-en-excel',
					title: 'Cuando la cartera vive en Excel',
					items: [
						{
							label: 'Cuotas calculadas a mano',
							value: 'Cada cronograma depende de una fórmula que alguien copió, y un error se repite en todos los créditos.',
						},
						{
							label: 'Pagos validados por mensaje',
							value: 'Caja avisa por WhatsApp, alguien actualiza la hoja y nadie sabe después quién validó qué.',
						},
						{
							label: 'Mora que se descubre tarde',
							value: 'Sin un registro único, los atrasos aparecen recién al armar el reporte.',
						},
						{
							label: 'Una versión por sede',
							value: 'Cada oficina lleva su propio archivo y los números nunca cuadran al cierre.',
						},
					],
				},
				{
					id: 'que-cubre',
					title: 'Qué cubre el sistema',
					items: [
						{
							label: 'Solicitudes y admisión',
							value: 'Registro del cliente y de la solicitud, con sus documentos y su estado.',
						},
						{
							label: 'Evaluación',
							value: 'Evaluación diferenciada según el tipo de cliente, con la decisión y quién la tomó.',
						},
						{ label: 'Desembolso', value: 'Aprobación y registro del desembolso, sin archivos locales.' },
						{ label: 'Cronograma de pagos', value: 'Cuotas calculadas por el sistema con las reglas de tu entidad.' },
						{ label: 'Pagos y validación', value: 'Registro y validación de cada pago con fecha y responsable.' },
						{ label: 'Cobranza y mora', value: 'Seguimiento de cuotas vencidas y cálculo de la mora.' },
						{ label: 'Reprogramación', value: 'Cambios de cronograma registrados, sin perder el historial.' },
						{
							label: 'Cartera y reportes',
							value: 'Reportes financieros que salen de los registros, no de hojas paralelas.',
						},
					],
					body: [
						'Puedes ver el cálculo de cuotas funcionando en esta ',
						{ label: 'demo de cronograma de pagos', to: { page: 'demo' } },
						', con su PDF.',
					],
				},
				{
					id: 'permisos',
					title: 'Cada persona ve solo lo que le corresponde',
					body: 'El acceso se controla por usuario, por rol y por sede. Un asesor ve su cartera, caja registra pagos, y el administrador ve todas las sedes. Los permisos se validan en el servidor, no solo en la pantalla, y cada operación queda en el historial con fecha y responsable.',
				},
				{
					id: 'resultados',
					title: 'Resultados en sistemas reales',
					projects: [
						{
							project: 'financial-disbursement-management',
							text: 'En producción en una entidad del sector financiero. 50 % menos pasos manuales al validar pagos, 147 endpoints REST para préstamos, pagos, cuotas, cartera, moras y reprogramación, y 21 suites de pruebas sobre las reglas críticas.',
						},
						{
							project: 'credit-management-platform',
							text: 'En producción en la misma entidad. Del ingreso del cliente al seguimiento de cartera, en trece dominios de negocio, con 115 tests que vigilan las fronteras entre módulos.',
						},
					],
				},
				{
					id: 'comercial-o-a-medida',
					title: '¿Software de cobranza comercial o a medida?',
					body: 'Un software de cobranza comercial sirve si tu política de créditos encaja en lo que trae. Un sistema a medida conviene cuando tienes reglas propias de evaluación, productos con condiciones distintas o varias sedes con permisos diferentes, o cuando necesitas que el sistema se conecte con lo que ya usas. Además, el código queda a tu nombre y no pagas licencias por usuario.',
				},
			],
			faq: [
				{
					question: '¿Sirve para cooperativas, cajas o casas de préstamo?',
					answer:
						'Sí. Si prestas dinero y lo cobras en cuotas, el flujo es el mismo, de la solicitud y la evaluación al desembolso, el cronograma y la cobranza. Lo que cambia son tus reglas, y esas se construyen a tu medida.',
				},
				{
					question: '¿Puedo pasar mi cartera actual desde Excel?',
					answer:
						'Sí, por etapas y sin detener la operación. El sistema toma un flujo a la vez, por ejemplo los pagos, mientras la hoja queda como respaldo.',
					more: [
						'Lo explico en ',
						{ label: 'Migrar de Excel a un sistema web', to: { note: 'migrar-de-excel-a-sistema-web' } },
						'.',
					],
				},
				{
					question: '¿Cómo sé que los cálculos son correctos?',
					answer:
						'Las reglas críticas, como pagos, moras, reprogramaciones y el cálculo de cuotas, quedan cubiertas por pruebas automatizadas que se ejecutan con cada cambio.',
				},
			],
			cta: {
				title: '¿Tu cartera todavía depende de hojas de cálculo?',
				copy: 'Cuéntame cómo registras los pagos y qué parte de la cobranza sigue en Excel o se hace a mano.',
				action: 'Cuéntame tu proceso',
			},
			schema: {
				name: 'Sistema de cobranzas y créditos a medida',
				serviceType: 'Software de cobranzas y créditos',
				description:
					'Sistema web a medida para gestionar solicitudes, evaluación, desembolsos, cronogramas, pagos, mora y reportes de cartera, con permisos por usuario, rol y sede.',
				audience: 'Financieras, cooperativas y empresas que otorgan créditos',
			},
		},
		'api-development': {
			name: 'APIs e integraciones',
			tagline: 'Conecta tus sistemas entre sí',
			projectLink: 'Desarrollo de APIs REST',
			meta: {
				title: 'Desarrollo de APIs REST e integraciones | Josué Correa',
				description:
					'Desarrollo de APIs REST con Laravel para tu frontend web y para conectar sistemas que hoy no se comunican. Autenticación, permisos y pruebas incluidos.',
			},
			hero: {
				title: 'Desarrollo de APIs REST e integración de sistemas con Laravel',
				lead: 'Desarrollo APIs que sostienen tu frontend web y conectan los sistemas que ya usas, para que los datos dejen de copiarse a mano.',
				cta: 'Cuéntame qué sistemas necesitas conectar',
			},
			sections: [
				{
					id: 'para-que-sirve',
					title: 'Para qué te sirve una API',
					items: [
						{
							label: 'Un frontend que no depende de hojas ni de procesos manuales',
							value: 'Tu aplicación web lee y guarda datos en un backend con reglas claras.',
						},
						{
							label: 'Sistemas que se hablan',
							value: 'Si hoy el mismo dato se escribe dos veces en programas distintos, una integración lo pasa de uno a otro.',
						},
						{
							label: 'Reportes y documentos al momento',
							value: 'La API genera reportes y PDFs desde los datos, sin armarlos a mano.',
						},
					],
				},
				{
					id: 'que-construyo',
					title: 'Qué construyo',
					items: [
						{
							label: 'APIs REST para frontends web',
							value: 'El backend completo de una aplicación en React o en el framework que uses.',
						},
						{
							label: 'Integración entre sistemas internos',
							value: 'Conexión entre los sistemas de tu empresa que hoy no se comunican.',
						},
						{
							label: 'Backend para un frontend que ya tienes',
							value: 'Si tu equipo ya tiene la interfaz, construyo la API que la alimenta.',
						},
						{ label: 'Reportes y PDFs desde la API', value: 'Documentos generados con los datos del sistema.' },
					],
				},
				{
					id: 'como-la-diseno',
					title: 'Cómo diseño una API que no se rompe',
					items: [
						{
							label: 'Autenticación y permisos en el servidor',
							value: 'Cada ruta comprueba quién eres y qué puedes hacer; la pantalla no decide.',
						},
						{
							label: 'Validación de cada petición',
							value: 'Los datos se validan antes de tocar la base de datos.',
						},
						{
							label: 'Contrato de rutas con pruebas',
							value: [
								'Un test congela las rutas públicas de la API, así puedo reorganizar el backend sin romper a quien la consume. Lo explico en ',
								{ label: 'Contrato de rutas en Laravel', to: { note: 'contrato-de-rutas-laravel' } },
								'.',
							],
						},
						{
							label: 'Reglas de negocio separadas del HTTP',
							value: 'La API recibe la petición y la entrega a un caso de uso, de modo que la lógica se prueba sola.',
						},
					],
				},
				{
					id: 'apis-construidas',
					title: 'APIs que ya construí',
					projects: [
						{
							project: 'financial-disbursement-management',
							text: 'En producción en una entidad del sector financiero, con 147 endpoints REST sobre sesión JWT para préstamos, pagos, cuotas, cartera, moras y reprogramación, y 21 suites de pruebas sobre las reglas críticas.',
						},
						{
							project: 'credit-management-platform',
							text: 'API de trece módulos protegida por un test de contrato, para migrar la arquitectura por fases sin romper el frontend.',
						},
					],
				},
			],
			faq: [
				{
					question: '¿Puedes conectar mi sistema con otro que ya uso?',
					answer:
						'Depende de lo que ofrezca ese otro sistema, que puede ser una API, exportaciones de archivos o acceso a su base de datos. Lo reviso en la primera conversación y te digo qué opción es viable antes de cotizar.',
				},
				{
					question: '¿Trabajas solo el backend si ya tengo frontend?',
					answer: 'Sí. Me integro con tu equipo, acordamos las rutas y construyo la API que tu interfaz necesita.',
				},
				{
					question: '¿Cómo proteges una API?',
					answer:
						'Las rutas privadas exigen autenticación y comprueban los permisos en el servidor. Un test verifica que las rutas incluidas en el contrato conserven su método, URI, controlador y middleware de seguridad, así que si un cambio quita una protección, la prueba falla antes de publicarse.',
				},
			],
			cta: {
				title: '¿Tienes sistemas que no se hablan entre sí?',
				copy: 'Cuéntame cuáles son y qué datos necesitas mover.',
				action: 'Cuéntame tu proyecto',
			},
			schema: {
				name: 'Desarrollo de APIs REST e integraciones',
				serviceType: 'Desarrollo de APIs',
				description:
					'APIs REST con Laravel para frontends web e integración entre sistemas, con autenticación, permisos en el servidor y pruebas automatizadas.',
			},
		},
		'web-pages': {
			name: 'Páginas web y landings',
			tagline: 'Webs rápidas con SEO técnico',
			meta: {
				title: 'Diseño de páginas web en Piura y Perú | Josué Correa',
				description:
					'Páginas web y landing pages a medida en Piura y todo Perú. Rápidas, con SEO técnico y un formulario conectado a un backend propio. Landing desde S/ 599.',
			},
			hero: {
				title: 'Páginas web y landings para empresas en Piura y todo Perú',
				lead: 'Hago webs y landing pages a medida, sin plantillas, que cargan rápido y cumplen los requisitos técnicos de Google.',
				cta: 'Cuéntame tu proyecto',
			},
			sections: [
				{
					id: 'que-hago',
					title: 'Qué hago y cuánto cuesta',
					plans: [
						{
							name: 'Landing de captación',
							value: 'Una página para una campaña o producto, con formulario y SEO básico, publicada en tu dominio.',
							price: 'Desde S/ 599',
							time: 'Lista en 1 semana',
						},
						{
							name: 'Web corporativa',
							value: 'Hasta cinco páginas para presentar tu empresa, tus servicios y tu contacto, con SEO técnico.',
							price: 'Desde S/ 1 999',
							time: 'Lista en 3 semanas',
						},
						{
							name: 'Mejora de una web existente',
							value: 'Velocidad, SEO técnico o rehacerla. La reviso primero y te paso un precio cerrado.',
							price: 'Según revisión',
						},
					],
					plansNote: 'El dominio y el hosting se pagan aparte y quedan a tu nombre.',
				},
				{
					id: 'cuando-conviene',
					title: 'Cuándo te conviene una web nueva',
					intro: 'Si alguno de estos casos te suena, tu web te está costando clientes.',
					items: [
						{
							label: 'Tarda en cargar',
							value: 'La gente se va antes de verla, sobre todo desde el celular con datos móviles.',
						},
						{
							label: 'No apareces en Google',
							value: 'Cuando buscan lo que vendes, aparece tu competencia y tú no.',
						},
						{
							label: 'Campañas sin destino',
							value: 'Lanzas una campaña y no tienes una página a la que mandar el tráfico.',
						},
						{
							label: 'Formulario que falla',
							value: 'El formulario de tu web no te avisa o se llena de spam.',
						},
					],
				},
				{
					id: 'como-estan-hechas',
					title: 'Cómo están hechas',
					body: 'Están hechas con Astro, sin plantillas ni constructores visuales. El resultado es HTML ligero que carga rápido en un celular con datos móviles. El formulario lo recibe un backend propio con protección contra bots, y cada mensaje queda guardado aunque falle el correo. No usan cookies de seguimiento.',
				},
				{
					id: 'un-ejemplo',
					title: 'Un ejemplo que puedes revisar',
					body: [
						'Esta misma web. Está en dos idiomas, tiene datos estructurados para Google, una imagen para redes por cada nota y política de seguridad de contenido. El formulario de contacto usa una API en Laravel hecha por mí. Puedes ',
						{ label: 'medirla en PageSpeed Insights', to: { href: 'https://pagespeed.web.dev/report?url=https://josuecorreaq.com/' } },
						' y ver el resultado tú mismo.',
					],
				},
			],
			faq: [
				{
					question: '¿Qué incluye el precio?',
					answer:
						'Diseño, desarrollo, textos ajustados contigo, formulario, SEO técnico y publicación en tu dominio. El dominio y el hosting se pagan aparte y quedan a tu nombre.',
				},
				{
					question: '¿Puedo editar la web yo mismo?',
					answer:
						'Los cambios de texto o imágenes que pidas en el primer mes van incluidos. Después puedo hacerlos por encargo, o dejarte un panel de edición si lo necesitas a menudo.',
				},
				{
					question: '¿Por qué no WordPress?',
					answer:
						'Una web en Astro no tiene plugins que actualizar ni panel que proteger, y carga más rápido. Si ya tienes WordPress y prefieres mantenerlo, lo revisamos en la primera conversación.',
				},
				{
					question: '¿Ayudas con los textos?',
					answer:
						'Sí. Tú me cuentas tu negocio y yo los ordeno para que se entiendan rápido y respondan lo que busca tu cliente.',
				},
			],
			cta: {
				title: '¿Necesitas una web que traiga clientes?',
				copy: 'Cuéntame qué vendes y a quién quieres llegar.',
				action: 'Cuéntame tu proyecto',
			},
			schema: {
				name: 'Diseño y desarrollo de páginas web y landings',
				serviceType: 'Desarrollo web',
				description:
					'Páginas web corporativas y landing pages a medida con Astro, rápidas, con SEO técnico y un formulario conectado a un backend propio.',
				offers: [
					{ name: 'Landing de captación', minPrice: 599, currency: 'PEN' },
					{ name: 'Web corporativa', minPrice: 1999, currency: 'PEN' },
				],
			},
		},
	},
	en: {
		'custom-software': {
			name: 'Custom software',
			tagline: 'Internal systems for your operations',
			meta: {
				title: 'Custom Software Development in Peru | Josue Correa',
				description:
					'Custom software development for businesses in Peru and abroad. Web management systems with your data in one place, role-based permissions and reports that build themselves.',
			},
			hero: {
				title: 'Custom software development for businesses in Peru and abroad',
				lead: 'I build custom software around your process, not the other way around. A web management system that replaces spreadsheets, email threads and scattered messages, with a date and an owner on every record.',
				cta: 'Tell me about your project',
			},
			sections: [
				{
					id: 'when-it-fits',
					title: 'When a custom system makes sense',
					intro: 'If any of these sounds familiar, your operation has outgrown spreadsheets.',
					items: [
						{
							label: 'Spreadsheets as the system',
							value: 'Operations depend on files that get copied and overwritten, and nobody knows which version is the right one.',
						},
						{
							label: 'Approvals over chat',
							value: 'Sign-offs arrive by WhatsApp or email, and afterwards there is no record of who approved what or when.',
						},
						{
							label: 'Reports by hand',
							value: 'At every month-end someone builds the reports by copying data from several places.',
						},
						{
							label: 'Data entered twice',
							value: 'The same data is typed into different programs because they do not talk to each other.',
						},
					],
					body: 'A custom system brings the data into one place, with rules that are applied the same way every time.',
				},
				{
					id: 'what-it-includes',
					title: 'What a custom system includes',
					items: [
						{
							label: 'Records with a date and an owner',
							value: 'Every operation is saved with who did it and when.',
						},
						{
							label: 'Role-based permissions',
							value: 'Each person sees and does only what their role allows, checked on the server.',
						},
						{ label: 'Searchable history', value: 'You can review what changed, who changed it and when.' },
						{
							label: 'Reports and PDFs',
							value: 'Certificates and reports generated from the system’s data, not assembled by hand.',
						},
						{
							label: 'Web dashboard',
							value: 'A React interface your team uses from the browser, with nothing to install.',
						},
					],
				},
				{
					id: 'what-i-build',
					title: 'Systems I build',
					items: [
						{
							label: 'Internal operations',
							value: 'Daily records, approvals and task tracking that live today in spreadsheets, email or WhatsApp.',
						},
						{
							label: 'Payments and disbursements',
							value: 'Recording, validating and approving payments, with a history of who did what.',
						},
						{
							label: 'Loans and collections',
							value: [
								'The full life of a loan, with its own page on ',
								{ label: 'loan and collections software', to: { service: 'loan-collections' } },
								'.',
							],
						},
						{
							label: 'Reports and documents',
							value: 'Reports, certificates and PDFs generated from the system’s data.',
						},
					],
					body: [
						'If your system needs to connect with others you already use, I solve it with an API; I explain how in ',
						{ label: 'APIs and integrations', to: { service: 'api-development' } },
						'.',
					],
				},
				{
					id: 'from-spreadsheets',
					title: 'From spreadsheets to a web system without stopping operations',
					body: [
						'There is no need to switch the spreadsheet off on Friday and the system on on Monday. I turn the rules that live today in formulas and in your team’s heads into validations in the system, and I move the data in stages, one workflow at a time, with the spreadsheet as a fallback while operations continue. I go into detail in ',
						{
							label: 'Moving from Excel to a web system without stopping operations',
							to: { note: 'excel-to-web-system' },
						},
						'.',
					],
				},
				{
					id: 'how-i-build-it',
					title: 'How I build it to grow without breaking',
					body: [
						'I split the system by business domain, each with its own rules, and guard those boundaries with automated tests. That way I can add a new module or change an existing one without breaking the rest. I use Laravel, PHP and MySQL on the backend and React on the frontend. The architecture is explained in ',
						{ label: 'A modular monolith in Laravel', to: { note: 'modular-monolith-laravel' } },
						'.',
					],
				},
				{
					id: 'systems-built',
					title: 'Systems I have built',
					projects: [
						{
							project: 'financial-disbursement-management',
							text: 'In production at a financial institution. It cut manual steps in payment validation by 50 %, with 147 REST endpoints and 21 test suites.',
						},
						{
							project: 'credit-management-platform',
							text: 'In production at the same institution. Thirteen business domains, access by user, role and branch, and 115 tests guarding the boundaries between modules.',
						},
					],
				},
				{
					id: 'custom-or-off-the-shelf',
					title: 'Custom system or off-the-shelf software?',
					body: 'If existing software covers your process, starting there is usually cheaper. A custom system makes sense when your rules do not fit that software, when you need to connect several systems, or when the spreadsheets you rely on no longer keep up. In our first conversation I will tell you honestly which of the two suits you.',
				},
			],
			faq: [
				{
					question: 'What is custom software development?',
					answer:
						'It means building a system around your company’s process instead of bending your process to fit generic software. It does what your operation needs, with your rules, your roles and your reports, and you own the code.',
				},
				{
					question: 'Can I start with one part of the system?',
					answer:
						'Yes. The proposal splits the system into stages, and the first one can be the module that causes you the most trouble today. At every delivery you see the progress working.',
				},
				{
					question: 'How much does a custom system cost?',
					answer:
						'It depends on the scope, meaning how many modules, roles and reports it has and which systems it integrates with. After a first conversation I send you a proposal with the scope, the stages and the cost of each one.',
				},
			],
			cta: {
				title: 'Have a process that needs order?',
				copy: 'Tell me how it works today and I will send you a proposal.',
				action: 'Tell me about your project',
			},
			schema: {
				name: 'Custom software development',
				serviceType: 'Custom software development',
				description:
					'Web management systems built around each company’s process, with role-based permissions, history and reports.',
			},
		},
		'loan-collections': {
			name: 'Loan and collections software',
			tagline: 'Portfolio, payments and arrears in one place',
			projectLink: 'Custom loan and collections software',
			meta: {
				title: 'Custom Loan and Collections Software | Josue Correa',
				description:
					'Custom loan management and collections software. Applications, assessment, payment schedules, payments and arrears in one system, with permissions by role and branch.',
			},
			hero: {
				title: 'Custom loan and collections software for lenders',
				lead: 'I build the lending and collections system that takes every loan from application to final payment, with permissions by role and branch. I have built two of them and both are in production at a financial institution.',
				cta: 'Tell me how you manage your portfolio today',
			},
			sections: [
				{
					id: 'portfolio-in-spreadsheets',
					title: 'When the portfolio lives in spreadsheets',
					items: [
						{
							label: 'Installments calculated by hand',
							value: 'Every schedule depends on a formula someone copied, and one mistake repeats across every loan.',
						},
						{
							label: 'Payments confirmed by message',
							value: 'The cashier sends a WhatsApp, someone updates the sheet, and later nobody knows who validated what.',
						},
						{
							label: 'Arrears found too late',
							value: 'Without a single record, late payments only show up when the report is put together.',
						},
						{
							label: 'One version per branch',
							value: 'Each office keeps its own file and the numbers never add up at closing.',
						},
					],
				},
				{
					id: 'what-it-covers',
					title: 'What the system covers',
					items: [
						{
							label: 'Applications and intake',
							value: 'Client and application records, with their documents and status.',
						},
						{
							label: 'Assessment',
							value: 'Assessment tailored to each type of client, with the decision and who made it.',
						},
						{ label: 'Disbursement', value: 'Approval and recording of the disbursement, without local files.' },
						{ label: 'Payment schedule', value: 'Installments calculated by the system with your institution’s rules.' },
						{ label: 'Payments and validation', value: 'Every payment recorded and validated with a date and an owner.' },
						{ label: 'Collections and arrears', value: 'Tracking of overdue installments and calculation of late fees.' },
						{ label: 'Rescheduling', value: 'Schedule changes recorded without losing the history.' },
						{
							label: 'Portfolio and reports',
							value: 'Financial reports that come from the records, not from parallel spreadsheets.',
						},
					],
					body: [
						'You can see installments being worked out in this ',
						{ label: 'payment schedule demo', to: { page: 'demo' } },
						', PDF included.',
					],
				},
				{
					id: 'permissions',
					title: 'Everyone sees only what they should',
					body: 'Access is controlled by user, by role and by branch. An advisor sees their own portfolio, the cashier records payments, and the administrator sees every branch. Permissions are checked on the server, not only on screen, and every operation stays in the history with a date and an owner.',
				},
				{
					id: 'results',
					title: 'Results in real systems',
					projects: [
						{
							project: 'financial-disbursement-management',
							text: 'In production at a financial institution. 50 % fewer manual steps in payment validation, 147 REST endpoints for loans, payments, installments, portfolio, arrears and rescheduling, and 21 test suites on the critical rules.',
						},
						{
							project: 'credit-management-platform',
							text: 'In production at the same institution. From client intake to portfolio tracking, across thirteen business domains, with 115 tests guarding the boundaries between modules.',
						},
					],
				},
				{
					id: 'off-the-shelf-or-custom',
					title: 'Off-the-shelf collections software or a custom system?',
					body: 'Off-the-shelf collections software works if your credit policy fits what it offers. A custom system makes sense when you have your own assessment rules, products with different terms or several branches with different permissions, or when the system has to connect with what you already use. You also own the code and pay no per-user licenses.',
				},
			],
			faq: [
				{
					question: 'Does it work for credit unions, savings banks or lending businesses?',
					answer:
						'Yes. If you lend money and collect it in installments, the flow is the same, from application and assessment to disbursement, schedule and collections. What changes are your rules, and those are built to fit you.',
				},
				{
					question: 'Can I move my current portfolio from Excel?',
					answer:
						'Yes, in stages and without stopping operations. The system takes over one workflow at a time, payments for example, while the spreadsheet stays as a fallback.',
					more: [
						'I explain how in ',
						{ label: 'Moving from Excel to a web system', to: { note: 'excel-to-web-system' } },
						'.',
					],
				},
				{
					question: 'How do I know the calculations are right?',
					answer:
						'The critical rules, such as payments, late fees, rescheduling and installment calculation, are covered by automated tests that run on every change.',
				},
			],
			cta: {
				title: 'Does your portfolio still depend on spreadsheets?',
				copy: 'Tell me how you record payments and which part of collections still runs in Excel or by hand.',
				action: 'Tell me about your process',
			},
			schema: {
				name: 'Custom loan and collections software',
				serviceType: 'Loan management and collections software',
				description:
					'A custom web system to manage loan applications, assessment, disbursements, payment schedules, payments, arrears and portfolio reports, with permissions by user, role and branch.',
				audience: 'Lenders, credit unions and businesses that grant loans',
			},
		},
		'api-development': {
			name: 'APIs and integrations',
			tagline: 'Connect your systems to each other',
			projectLink: 'REST API development',
			meta: {
				title: 'REST API Development and Integrations | Josue Correa',
				description:
					'REST API development with Laravel for your web frontend and to connect systems that do not talk to each other today. Authentication, permissions and tests included.',
			},
			hero: {
				title: 'REST API development and system integration with Laravel',
				lead: 'I build APIs that power your web frontend and connect the systems you already use, so data stops being copied by hand.',
				cta: 'Tell me which systems you need to connect',
			},
			sections: [
				{
					id: 'what-an-api-does',
					title: 'What an API does for you',
					items: [
						{
							label: 'A frontend that does not depend on spreadsheets or manual steps',
							value: 'Your web application reads and saves data through a backend with clear rules.',
						},
						{
							label: 'Systems that talk to each other',
							value: 'If the same data is typed twice into different programs today, an integration moves it from one to the other.',
						},
						{
							label: 'Reports and documents on demand',
							value: 'The API generates reports and PDFs from the data, without assembling them by hand.',
						},
					],
				},
				{
					id: 'what-i-build',
					title: 'What I build',
					items: [
						{
							label: 'REST APIs for web frontends',
							value: 'The full backend of an application in React or the framework you use.',
						},
						{
							label: 'Integration between internal systems',
							value: 'Connections between your company’s systems that do not talk to each other today.',
						},
						{
							label: 'A backend for a frontend you already have',
							value: 'If your team already has the interface, I build the API that feeds it.',
						},
						{ label: 'Reports and PDFs from the API', value: 'Documents generated from the system’s data.' },
					],
				},
				{
					id: 'how-i-design-it',
					title: 'How I design an API that does not break',
					items: [
						{
							label: 'Authentication and permissions on the server',
							value: 'Every route checks who you are and what you are allowed to do; the screen does not decide.',
						},
						{
							label: 'Validation of every request',
							value: 'Data is validated before it touches the database.',
						},
						{
							label: 'A route contract with tests',
							value: [
								'A test freezes the API’s public routes, so I can reorganize the backend without breaking whoever consumes it. I explain how in ',
								{ label: 'A route contract in Laravel', to: { note: 'laravel-route-contract' } },
								'.',
							],
						},
						{
							label: 'Business rules kept apart from HTTP',
							value: 'The API receives the request and hands it to a use case, so the logic can be tested on its own.',
						},
					],
				},
				{
					id: 'apis-built',
					title: 'APIs I have built',
					projects: [
						{
							project: 'financial-disbursement-management',
							text: 'In production at a financial institution, with 147 REST endpoints behind a JWT session for loans, payments, installments, portfolio, arrears and rescheduling, and 21 test suites on the critical rules.',
						},
						{
							project: 'credit-management-platform',
							text: 'A thirteen-module API guarded by a contract test, so the architecture could be migrated in phases without breaking the frontend.',
						},
					],
				},
			],
			faq: [
				{
					question: 'Can you connect my system with another one I already use?',
					answer:
						'It depends on what that other system offers, which may be an API, file exports or access to its database. I review it in our first conversation and tell you which option is viable before quoting.',
				},
				{
					question: 'Do you work only on the backend if I already have a frontend?',
					answer: 'Yes. I work alongside your team, we agree on the routes and I build the API your interface needs.',
				},
				{
					question: 'How do you secure an API?',
					answer:
						'Private routes require authentication and check permissions on the server. A test verifies that the routes in the contract keep their method, URI, controller and security middleware, so if a change removes a protection, the test fails before it ships.',
				},
			],
			cta: {
				title: 'Have systems that do not talk to each other?',
				copy: 'Tell me which ones they are and what data you need to move.',
				action: 'Tell me about your project',
			},
			schema: {
				name: 'REST API development and integrations',
				serviceType: 'API development',
				description:
					'REST APIs with Laravel for web frontends and integration between systems, with authentication, server-side permissions and automated tests.',
			},
		},
		'web-pages': {
			name: 'Websites and landing pages',
			tagline: 'Fast websites with technical SEO',
			meta: {
				title: 'Website and Landing Page Development | Josue Correa',
				description:
					'Custom websites and landing pages for businesses in Peru and abroad. Fast, with technical SEO and a contact form backed by its own API. Landing pages from US$160.',
			},
			hero: {
				title: 'Websites and landing pages for businesses in Peru and abroad',
				lead: 'I build custom websites and landing pages, with no templates, that load fast and meet Google’s technical requirements.',
				cta: 'Tell me about your project',
			},
			sections: [
				{
					id: 'what-i-do',
					title: 'What I do and what it costs',
					plans: [
						{
							name: 'Lead-generation landing page',
							value: 'A page for a campaign or product, with a form and basic SEO, published on your domain.',
							price: 'From US$160',
							time: 'Ready in 1 week',
						},
						{
							name: 'Business website',
							value: 'Up to five pages to present your company, your services and how to reach you, with technical SEO.',
							price: 'From US$540',
							time: 'Ready in 3 weeks',
						},
						{
							name: 'Improving an existing website',
							value: 'Speed, technical SEO or a rebuild. I review it first and send you a fixed price.',
							price: 'After a review',
						},
					],
					plansNote: 'The domain and hosting are paid separately and stay in your name.',
				},
				{
					id: 'when-you-need-one',
					title: 'When you need a new website',
					intro: 'If any of these sounds familiar, your website is costing you clients.',
					items: [
						{
							label: 'It loads slowly',
							value: 'People leave before they see it, especially on a phone with mobile data.',
						},
						{
							label: 'You do not show up on Google',
							value: 'When people search for what you sell, your competitors appear and you do not.',
						},
						{
							label: 'Campaigns with nowhere to land',
							value: 'You launch a campaign and have no page to send the traffic to.',
						},
						{
							label: 'A form that fails',
							value: 'Your website’s form does not notify you, or it fills up with spam.',
						},
					],
				},
				{
					id: 'how-they-are-built',
					title: 'How they are built',
					body: 'They are built with Astro, with no templates or visual builders. The result is lightweight HTML that loads fast on a phone with mobile data. The form is received by its own backend with bot protection, and every message is saved even if the email fails. They use no tracking cookies.',
				},
				{
					id: 'an-example',
					title: 'An example you can check',
					body: [
						'This very website. It is in two languages, has structured data for Google, a social image for every note and a content security policy. The contact form uses a Laravel API I built. You can ',
						{ label: 'test it on PageSpeed Insights', to: { href: 'https://pagespeed.web.dev/report?url=https://josuecorreaq.com/en/' } },
						' and see the result for yourself.',
					],
				},
			],
			faq: [
				{
					question: 'What does the price include?',
					answer:
						'Design, development, copy refined with you, the form, technical SEO and publishing on your domain. The domain and hosting are paid separately and stay in your name.',
				},
				{
					question: 'Can I edit the website myself?',
					answer:
						'Text or image changes you ask for in the first month are included. After that I can make them on request, or set up an editing panel if you need it often.',
				},
				{
					question: 'Why not WordPress?',
					answer:
						'An Astro website has no plugins to update and no admin panel to protect, and it loads faster. If you already have WordPress and prefer to keep it, we can look at it in our first conversation.',
				},
				{
					question: 'Do you help with the copy?',
					answer:
						'Yes. You tell me about your business and I organize the copy so it reads quickly and answers what your clients are looking for.',
				},
			],
			cta: {
				title: 'Need a website that brings in clients?',
				copy: 'Tell me what you sell and who you want to reach.',
				action: 'Tell me about your project',
			},
			schema: {
				name: 'Website and landing page design and development',
				serviceType: 'Web development',
				description:
					'Custom business websites and landing pages built with Astro, fast, with technical SEO and a contact form backed by its own API.',
				offers: [
					{ name: 'Lead-generation landing page', minPrice: 160, currency: 'USD' },
					{ name: 'Business website', minPrice: 540, currency: 'USD' },
				],
			},
		},
	},
};

const translations = {
	es: {
		meta: {
			title: 'Josué Correa | Desarrollador Backend en Piura, Perú',
			description:
				'Josué Correa Quispe, desarrollador backend en Piura, Perú. Convierto procesos manuales en sistemas claros con Laravel, PHP y MySQL. Presencial o remoto.',
		},
		nav: {
			services: 'Servicios',
			projects: 'Proyectos',
			approach: 'Enfoque',
			trajectory: 'Trayectoria',
			notes: 'Notas',
			contact: 'Contacto',
			cv: 'CV',
			cvLabel: 'Ver CV',
			menu: 'Menú',
			mainLabel: 'Navegación principal',
			languageLabel: 'Ver esta página en inglés',
			homeLabel: 'Josué Correa, inicio',
		},
		hero: {
			title: 'Convierto procesos manuales en sistemas claros que crecen',
			titleMark: 'sin romperse',
			intro: 'Soy Josué Correa, desarrollador backend.',
			contactCta: 'Cuéntame tu proyecto',
			projectsCta: 'Ver proyectos',
			profileAlt: 'Retrato de Josué Correa',
			facts: [
				{ label: 'Ubicación', value: 'Piura, Perú', icon: 'location' },
				{ label: 'Disponibilidad', value: 'Presencial o remoto', icon: 'circle-check' },
			],
		},
		reasons: {
			title: 'Por qué trabajar conmigo',
			items: [
				{ label: 'Trato directo', value: 'Hablas con quien construye tu sistema, sin vendedores ni intermediarios.' },
				{ label: 'Experiencia en préstamos', value: 'Conozco préstamos, cuotas, pagos y mora por dos sistemas reales en producción.' },
				{ label: 'El código es tuyo', value: 'Queda a nombre de tu empresa y no pagas licencias por usuario.' },
			],
		},
		approach: {
			titleLead: 'El problema casi nunca es la tecnología.',
			titleRest: 'Es que nadie sabe cuál es el dato bueno.',
			changesLabel: 'Qué cambia en el día a día',
			changes: [
				{
					from: 'De datos repartidos entre Excel, correo y mensajería',
					to: 'a un solo sistema donde cada registro tiene fecha y responsable.',
				},
				{
					from: 'De una versión de la información por área',
					to: 'a una única fuente de datos, con permisos por rol.',
				},
				{
					from: 'De preguntar quién cambió qué',
					to: 'a un historial consultable de cada operación.',
				},
			],
			principlesLabel: 'Cómo lo construyo',
			// One principle per architecture layer, in layer order (Http, Application, Domain, Infrastructure).
			principles: [
				'Acceso controlado en el servidor',
				'Cambios verificados por tests',
				'Separación por dominios',
				'Persistencia fuera del dominio',
			],
			diagramLink: 'Ver la arquitectura completa',
		},
		experience: {
			title: 'Trayectoria',
			copy: 'De un primer sistema en producción a una plataforma que crece por fases.',
			currentLabel: 'En curso',
			items: [
				{
					year: '2026',
					range: 'De enero a hoy',
					current: true,
					role: 'Desarrollador de software',
					organization: 'Entidad del sector financiero',
					project: 'Plataforma Integral de Gestión Crediticia',
					highlights: [
						'Arquitectura modular de trece dominios.',
						'Control de accesos por usuario, rol y sede.',
						'Migración por fases sobre tests de contrato.',
					],
				},
				{
					year: '2025',
					range: 'De abril a diciembre',
					current: false,
					role: 'Desarrollador web',
					organization: 'Entidad del sector financiero',
					project: 'Sistema de Gestión de Desembolsos',
					highlights: [
						'APIs REST con Laravel y frontend en React.',
						'Operación centralizada y trazable, sin archivos locales.',
						'Soporte de incidencias con el sistema en producción.',
					],
				},
			],
		},
		cv: {
			modalTitle: 'Curriculum vitae',
			close: 'Cerrar',
			loading: 'Cargando el CV…',
			loadError: 'No se pudo cargar el CV. Revisa tu conexión y vuelve a abrirlo.',
			name: 'Josué Andrés Correa Quispe',
			role: 'Ingeniero de Sistemas · Desarrollador Backend',
			location: 'Piura, Perú',
			email: 'contacto@josuecorreaq.com',
			linkedin: 'linkedin.com/in/josuecorreaqu',
			github: 'github.com/josuecorreaq',
			summary:
				'Ingeniero de Sistemas y desarrollador web con experiencia en Laravel, React y MySQL. Desarrollo APIs REST y sistemas orientados a automatizar procesos, garantizar la consistencia de datos y facilitar el mantenimiento y crecimiento de las aplicaciones.',
			sections: {
				experience: 'Experiencia',
				education: 'Educación',
				skills: 'Habilidades técnicas',
				languages: 'Idiomas',
				competencies: 'Competencias',
			},
			experience: [
				{
					organization: 'Entidad del sector financiero',
					location: 'Piura, Perú',
					role: 'Desarrollador de software',
					period: 'Enero de 2026 a la actualidad',
					bullets: [
						'Desarrollo una plataforma integral de gestión crediticia con Laravel, React y MySQL, cubriendo admisiones, evaluaciones, créditos y seguimiento de cartera.',
						'Diseñé la arquitectura como monolito modular: trece dominios que migran por fases a las capas Http, Application, Domain e Infrastructure, con fronteras vigiladas por tests de arquitectura.',
						'Implementé autorización por usuario, rol y sede, con evaluación diferenciada según el tipo de cliente.',
						'Sostengo la migración progresiva con un test de contrato que congela las rutas públicas de la API, de modo que reestructurar un módulo no rompe al frontend.',
					],
				},
				{
					organization: 'Entidad del sector financiero',
					location: 'Piura, Perú',
					role: 'Desarrollador web',
					period: 'Abril a diciembre de 2025',
					bullets: [
						'Implementé un sistema web para la gestión de préstamos, pagos y reportería financiera, migrando procesos operativos manuales hacia una plataforma centralizada y trazable.',
						'Digitalicé el flujo de desembolso, validación de pagos y seguimiento de cuotas, eliminando la dependencia de archivos locales y mejorando el acceso a la información para caja, asesores, operadores y administradores.',
						'Reduje en 50 % los pasos manuales del proceso de validación de pagos, reemplazando notificaciones internas y actualizaciones manuales por registros centralizados en el sistema.',
						'Desarrollé APIs REST con Laravel y componentes reutilizables en React para la gestión de préstamos, pagos, cuotas y reportes financieros.',
						'Estructuré módulos backend y frontend aplicando separación de responsabilidades, clean code y buenas prácticas, mejorando la mantenibilidad y escalabilidad del sistema.',
						'Resolví incidencias y requerimientos de lógica de negocio, priorizando seguridad, consistencia de datos y continuidad operativa.',
					],
				},
			],
			education: [
				{
					institution: 'Universidad César Vallejo',
					location: 'Piura, Perú',
					degree: 'Título profesional de Ingeniero de Sistemas',
					period: 'Mayo de 2026',
				},
				{
					institution: 'Universidad César Vallejo',
					location: 'Piura, Perú',
					degree: 'Bachiller en Ingeniería de Sistemas',
					period: 'Febrero de 2026',
				},
			],
			educationNote: 'Estudios realizados entre 2021 y 2025.',
			skills: [
				{ label: 'Lenguajes', value: 'PHP' },
				{ label: 'Frameworks y bibliotecas', value: 'Laravel, React, JavaScript, Tailwind CSS' },
				{ label: 'Bases de datos', value: 'MySQL' },
				{ label: 'Herramientas y tecnologías', value: 'Docker, Git' },
				{
					label: 'Prácticas de desarrollo',
					value: 'Clean code, separación de responsabilidades, reutilización de componentes, arquitectura mantenible',
				},
			],
			languages: [
				{ label: 'Español', value: 'Nativo' },
				{ label: 'Inglés', value: 'Intermedio' },
			],
			competencies: [
				'Trabajo en equipo',
				'Análisis y resolución de problemas',
				'Comunicación con stakeholders',
				'Adaptabilidad',
				'Mejora continua',
			],
		},
		projects: {
			title: 'Proyectos',
			copy: 'Dos sistemas en producción, y uno de ellos sigue creciendo por fases.',
			labels: {
				architecture: 'Arquitectura',
				layers: 'capas',
				viewProject: 'Ver proyecto completo',
				inspectHint: 'Selecciona una capa para ver de qué depende.',
				dependsOn: 'Depende de',
				noDependencies: 'No depende de ninguna capa',
			},
			items: [
				{
					name: 'Sistema de Gestión de Desembolsos Financieros',
					year: '2025',
					client: 'Sector financiero',
					coreLayer: 2,
					objective: 'Centralizar el desembolso, la validación de pagos, las cuotas y los reportes financieros.',
					context: 'Operación financiera sostenida por archivos y validaciones manuales, con información dispersa entre distintos responsables.',
					solution: 'Sistema web que ordena el flujo operativo, centraliza la información y mejora la trazabilidad de pagos y desembolsos.',
					role: 'Desarrollador web',
					decision: 'Separación de responsabilidades entre API, reglas de negocio, interfaz y persistencia para reducir acoplamiento y facilitar mantenimiento.',
					metrics: [
						{ value: '−50 %', label: 'Pasos manuales en validación de pagos', highlight: true },
						{ value: '147', label: 'Endpoints REST en producción' },
						{ value: '21', label: 'Suites de pruebas automatizadas' },
					],
					evidence: [
						'147 endpoints REST sobre sesión JWT: préstamos, pagos, cuotas, cartera, moras y reprogramación.',
						'21 suites de pruebas unitarias y de funcionalidad sobre las reglas críticas: autenticación, pagos, moras, cartera, reprogramación y calculadora.',
						'Reducción del 50 % en pasos manuales de validación de pagos, medida contra el proceso anterior.',
						'Reportes financieros generados desde los registros del sistema, no desde hojas de cálculo paralelas.',
					],
					architecture: {
						version: 'Producción',
						layers: [
							{
								name: 'HTTP / API',
								rule: 'Expone los 147 endpoints REST sobre sesión JWT y entrega cada petición a un caso de uso, sin decidir nada del negocio.',
								dependsOn: [1],
							},
							{
								name: 'Casos de uso',
								rule: 'Coordina cada operación de principio a fin (desembolso, pago, cuota, reprogramación) apoyándose en el dominio.',
								dependsOn: [2],
							},
							{
								name: 'Dominio de desembolsos',
								rule: 'Modela préstamos, pagos, cuotas, cartera y moras: el centro que el resto del sistema rodea.',
								dependsOn: [3],
							},
							{
								name: 'Reglas de negocio',
								rule: 'Reúne las validaciones de pagos que antes se hacían a mano, para que se apliquen siempre igual.',
								dependsOn: [4],
							},
							{
								name: 'Persistencia y auditoría',
								rule: 'Guarda cada operación con fecha y responsable; los reportes financieros salen de estos registros.',
								dependsOn: [],
							},
						],
					},
				},
				{
					name: 'Plataforma Integral de Gestión Crediticia',
					year: '2026',
					client: 'Sector financiero',
					coreLayer: 2,
					objective: 'Cubrir el ciclo crediticio completo, de la admisión y la evaluación hasta los créditos y el seguimiento de cartera, sobre una base modular que crece por fases.',
					context: 'Trece dominios de negocio con reglas propias, evaluación diferenciada por tipo de cliente y accesos delimitados por usuario, rol y sede.',
					solution: 'Monolito modular: cada dominio es un módulo con sus propias capas, que se completan módulo a módulo, y cada dependencia entre módulos queda declarada en un test.',
					role: 'Desarrollo full stack',
					decision: 'La capa Domain no conoce HTTP, base de datos, Auth ni Eloquent. Entre módulos, la vía de entrada es la capa Application de cada uno, con sus Queries, Actions y DTOs públicos; las excepciones, como el usuario autenticado, están acotadas por tests.',
					metrics: [
						{ value: '13', label: 'Dominios de negocio modulares' },
						{ value: '115', label: 'Tests que vigilan las fronteras entre módulos', highlight: true },
						{ value: '3', label: 'Niveles de acceso: usuario, rol y sede' },
					],
					evidence: [
						'Las 236 rutas de la API congeladas en un test de contrato que fija método, URI, controlador y middleware de cada una.',
						'115 tests de arquitectura: los módulos del flujo crediticio no forman ciclos ni importan la infraestructura de otro módulo, ninguna consulta cruda toca tablas ajenas, y toda dependencia nueva entre módulos tiene que declararse.',
						'Autorización en tres niveles: sesión JWT, permiso granular por acción y alcance por sede.',
						'Capa Domain sin HTTP, DB, Auth ni Eloquent; la capa Http no persiste datos ni resuelve servicios a mano.',
					],
					samples: [
						{
							label: 'Extracto del test de contrato',
							caption:
								'Cada fila fija método, URI, controlador y middleware. Si una migración los cambia, el test falla antes que el frontend.',
							rows: [
								'// RouteContractTest.php',
								'',
								"['GET', 'api/v1/proceso-negocio',",
								'  ProcesoNegocioController@index,',
								"  ['jwt', 'permiso:proceso.listar']],",
								'',
								"['PATCH', 'api/v1/proceso-negocio/{id}',",
								'  ProcesoNegocioController@update,',
								"  ['jwt', 'permiso:proceso.editar']],",
							],
						},
						{
							label: 'Extracto de los tests de arquitectura',
							caption:
								'Las fronteras entre módulos no dependen de la disciplina: 115 tests fallan si aparece una dependencia no declarada entre módulos o si una consulta cruda toca tablas ajenas.',
							rows: [
								'// ModuleDependencyBoundaryTest.php',
								'test_credit_flow_module_dependency_graph_is_acyclic',
								'test_cross_module_dependency_inventory_stays_fixed',
								'',
								'// ControllerHttpBoundaryTest.php',
								'test_http_layer_does_not_execute_unallowlisted_persistence_operations',
								'test_http_layer_does_not_use_the_service_locator',
								'',
								'// TableOwnershipBoundaryTest.php',
								'test_ninguna_consulta_cruda_toca_una_tabla_de_otro_owner',
								'test_la_lista_de_excepciones_sigue_vacia',
							],
						},
					],
					architecture: {
						version: 'Producción, en evolución',
						layers: [
							{
								name: 'Http',
								detail: 'controllers y requests',
								rule: 'Valida la entrada con requests y delega en un caso de uso, sin persistir datos ni resolver servicios a mano.',
								dependsOn: [1],
							},
							{
								name: 'Application',
								detail: 'casos de uso: Actions y Queries',
								rule: 'Coordina cada caso de uso y persiste a través de Infrastructure. Es la vía de entrada para otros módulos, con sus Queries, Actions y DTOs públicos.',
								dependsOn: [2, 3],
							},
							{
								name: 'Domain',
								detail: 'reglas de negocio',
								rule: 'Sin HTTP, DB, Auth ni Eloquent: las demás capas dependen de ella, nunca al revés.',
								dependsOn: [],
							},
							{
								name: 'Infrastructure',
								detail: 'persistencia y adapters',
								rule: 'Eloquent, consultas optimizadas y adapters. Conoce el dominio; el dominio no la conoce a ella.',
								dependsOn: [2],
							},
						],
					},
				},
			],
		},
		services: {
			meta: {
				title: 'Servicios de desarrollo de software en Piura | Josué Correa',
				description:
					'Desarrollo de software en Piura y todo Perú. Sistemas a medida, software de cobranzas y créditos, APIs con Laravel, y páginas web y landings. Presencial o remoto.',
			},
			label: 'Servicios',
			teaser: 'Desarrollo de software a medida, con sistemas web, APIs y páginas web para empresas en Piura, en todo Perú y en el extranjero.',
			teaserAction: 'Ver servicios',
			footerAll: 'Todos los servicios',
			menuLabel: 'Mostrar los servicios',
			breadcrumbLabel: 'Ruta de navegación',
			breadcrumbHome: 'Inicio',
			projectLinkEyebrow: '¿Necesitas un sistema así?',
			languageIndex: 'Ver los servicios en inglés',
			hero: {
				title: 'Servicios de desarrollo de software en Piura y todo Perú',
				lead: 'Soy Josué Correa, desarrollador backend en Piura. Construyo sistemas de gestión, software de cobranzas y créditos, APIs y páginas web para empresas de Piura, del resto de Perú y del extranjero.',
				cta: 'Cuéntame tu proyecto',
				facts: [
					{ label: 'Ubicación', value: 'Piura, Perú', icon: 'location' },
					{ label: 'Modalidad', value: 'Presencial en Piura o remoto', icon: 'circle-check' },
				],
			},
			offer: {
				title: 'Qué hago',
				items: [
					{
						id: 'sistemas-web-a-medida',
						service: 'custom-software',
						name: 'Desarrollo de software a medida',
						summary: 'Aplicaciones de gestión hechas a la medida de tu proceso, desde el registro diario hasta los reportes.',
						description:
							'Un sistema web hecho para tu proceso, que reemplaza las hojas de Excel, los correos y los mensajes sueltos por un solo lugar donde cada registro tiene fecha y responsable.',
					},
					{
						id: 'sistema-de-cobranzas-y-creditos',
						service: 'loan-collections',
						name: 'Sistema de cobranzas y créditos',
						summary: 'Solicitudes, evaluación, cronogramas, pagos y mora en un solo flujo, con permisos por rol y por sede.',
						description:
							'Solicitudes, evaluación, cronogramas, pagos y mora en un solo flujo, con permisos por rol y por sede. Es el tipo de sistema que más he construido.',
					},
					{
						id: 'apis-rest-e-integraciones',
						service: 'api-development',
						name: 'APIs e integraciones',
						summary: 'APIs para tu frontend web y para conectar los sistemas que tu negocio ya usa.',
						description:
							'APIs REST con Laravel para tu frontend web y para que los sistemas que ya usas se pasen los datos solos, sin copiarlos a mano.',
					},
					{
						id: 'paginas-web-y-landings',
						service: 'web-pages',
						name: 'Páginas web y landings',
						summary: 'Webs corporativas y landing pages rápidas, con SEO técnico y un formulario que te llega.',
						description:
							'Webs corporativas y landing pages a medida, rápidas, con SEO técnico y un formulario conectado a un backend propio. Landing desde S/ 599.',
					},
				],
			},
			process: {
				title: 'Cómo trabajo',
				label: 'Proceso',
				stages: 'etapas',
				caption: 'Cada entrega es software funcionando que revisas antes de pasar a la siguiente etapa.',
				steps: [
					{
						title: 'Conversación inicial',
						description:
							'Me cuentas cómo funciona hoy el proceso y qué está fallando. Primero entiendo el negocio, después elijo la tecnología.',
					},
					{
						title: 'Propuesta con alcance y etapas',
						description:
							'Te envío qué se construye, en qué etapas y cuánto cuesta. La cotización sale del alcance del proyecto a desarrollar.',
					},
					{
						title: 'Construcción por entregas',
						description: 'Trabajo por etapas y en cada entrega revisas el avance funcionando, no solo un informe.',
					},
					{
						title: 'Puesta en producción',
						description: 'El sistema entra en operación con un periodo de garantía incluido para corregir errores.',
					},
				],
			},
			reach: {
				title: 'Dónde trabajo',
				items: [
					{ label: 'Piura', value: 'Presencial, con reuniones en tu empresa para entender el proceso de cerca.' },
					{ label: 'Resto de Perú', value: 'Remoto, con reuniones por videollamada y entregas en línea.' },
					{ label: 'Extranjero', value: 'Remoto, en la zona horaria de Perú (UTC−5).' },
				],
			},
			evidence: {
				title: 'Sistemas que ya construí',
			},
			faq: {
				title: 'Preguntas frecuentes',
				items: [
					{
						question: '¿Cuánto tarda?',
						answer:
							'Un sistema pequeño toma de uno a dos meses. Un sistema complejo depende del alcance. La propuesta fija etapas con fechas, y en cada entrega ves el sistema funcionando.',
					},
					{
						question: '¿Trabajas presencial o remoto?',
						answer:
							'Presencial en Piura. Para el resto de Perú y el extranjero trabajo en remoto, con reuniones por videollamada.',
					},
					{
						question: '¿Qué pasa después de la entrega?',
						answer:
							'Cada proyecto incluye un periodo de garantía para corregir errores; su duración queda definida en la propuesta. Las mejoras y el soporte posteriores se acuerdan aparte.',
					},
					{
						question: '¿Con qué tecnologías trabajas?',
						answer: 'Laravel, PHP y MySQL en el backend, y React en el frontend web. En el desarrollo uso Git y Docker.',
					},
				],
			},
			cta: {
				title: '¿Tienes un proceso que ordenar?',
				copy: 'Cuéntame cómo funciona hoy y qué necesitas que cambie.',
				action: 'Contáctame',
			},
		},
		contact: {
			title: 'Hablemos de tu próximo proyecto.',
			channelsLabel: 'Escríbeme o encuéntrame en',
			form: {
				name: 'Nombre',
				email: 'Email',
				message: 'Mensaje',
				website: 'Sitio web',
				namePlaceholder: 'Tu nombre',
				nameRequired: 'Escribe tu nombre.',
				nameInvalid: 'El nombre no debe contener números.',
				emailRequired: 'Escribe tu email para poder responderte.',
				emailInvalid: 'Revisa el email. Debe tener esta forma: nombre@dominio.com.',
				messageRequired: 'Cuéntame qué necesitas.',
				messageShort: 'Añade un poco más de detalle, al menos 10 caracteres.',
				emailPlaceholder: 'tu@email.com',
				messagePlaceholder: 'Cuéntame brevemente qué necesitas construir o mejorar.',
				serviceOfInterest: 'Servicio de interés',
				submit: 'Enviar mensaje',
				sending: 'Enviando...',
				success: 'Mensaje recibido. Te responderé pronto.',
				error: 'No se pudo enviar el mensaje. Inténtalo nuevamente o escríbeme por email.',
				rateLimit: 'Demasiados intentos. Espera unos minutos antes de volver a enviar.',
				turnstileRequired: 'Completa la verificación antes de enviar.',
				turnstileError: 'La verificación expiró o no fue válida. Inténtalo nuevamente.',
				successTitle: 'Mensaje enviado',
				errorTitle: 'No se pudo enviar',
				close: 'Cerrar',
				consentPrefix: 'Al enviar aceptas la',
				consentLink: 'política de privacidad',
			},
			email: 'Email',
			linkedin: 'LinkedIn',
			github: 'GitHub',
			x: 'X',
			open: 'Abrir',
		},
		footer: {
			blurb: 'Desarrollador backend en Piura, Perú. Sistemas web a medida, APIs y automatización de procesos con Laravel, PHP y MySQL.',
			legalTitle: 'Legal',
			privacy: 'Política de privacidad',
			socialLabel: 'Redes',
			notesAll: 'Todas las notas',
		},
		notes: {
			meta: {
				title: 'Notas sobre páginas web y sistemas | Josué Correa',
				description:
					'Notas para dueños de negocio y desarrolladores, desde proyectos reales. Por qué tener web, landing o web corporativa, migrar de Excel y backend con Laravel.',
			},
			label: 'Notas',
			title: 'Notas',
			lead: 'Lo que aprendo construyendo webs y sistemas para negocios, contado para quien los usa y para quien los programa.',
			empty: 'Todavía no hay notas publicadas.',
			emptyAlternate: 'Leer las notas en inglés',
			published: 'Publicada',
			updated: 'Actualizada',
			minutesRead: 'min de lectura',
			toc: 'En esta nota',
			relatedProject: 'Caso de estudio relacionado',
			projectNotes: 'Notas sobre este proyecto',
			feedTitle: 'Notas de Josué Correa',
			contact: '¿Tu sistema tiene un problema parecido?',
			contactCopy: 'Cuéntame el flujo y las reglas que necesitas resolver, y conversemos cómo abordarlo.',
			contactAction: 'Contáctame',
			languageIndex: 'Ver las notas en inglés',
			languageHome: 'Ir al sitio en inglés',
		},
		demo: {
			meta: {
				title: 'Cronograma de pagos con PDF, demo | Josué Correa',
				description:
					'Crea un crédito de prueba, elige cuota francesa o partes iguales y descarga su cronograma de pagos en PDF. Una demo con datos ficticios.',
			},
			label: 'Demo de cronograma',
			title: 'Crea un crédito de prueba y descarga su cronograma',
			lead: 'Una muestra pequeña de lo que hace un sistema de créditos. Cambia los datos, compara los dos tipos de cuota y llévate el PDF.',
			linkAction: 'Probar la demo del cronograma de pagos',
			form: {
				title: 'Nuevo crédito',
				client: 'Cliente',
				clientExample: 'Negocio y Servicios Josué Correa',
				clientHint: 'Usa un nombre inventado. Lo que escribas no sale de tu navegador.',
				clientRequired: 'Escribe un nombre para el cronograma.',
				amount: 'Monto',
				amountRequired: 'Escribe el monto del crédito.',
				amountInvalid: 'El monto va de 500 a 500 000, con dos decimales como máximo.',
				rate: 'Tasa de interés (%)',
				rateHint: 'Por todo el plazo del crédito.',
				rateRequired: 'Escribe la tasa de interés.',
				rateInvalid: 'La tasa va de 0 a 100 %, con dos decimales como máximo.',
				installments: 'Número de cuotas',
				installmentsRequired: 'Escribe cuántas cuotas tendrá.',
				installmentsInvalid: 'Puede tener de 1 a 60 cuotas, en números enteros.',
				date: 'Fecha de desembolso',
				dateRequired: 'Elige la fecha de desembolso.',
				dateInvalid: 'Elige una fecha entre 2020 y 2099.',
				grace: 'Días de gracia',
				graceRequired: 'Escribe los días de gracia, o 0 si no hay.',
				graceInvalid: 'Puede tener de 0 a 90 días, en números enteros.',
				start: 'Fecha de inicio',
				startHint: 'Desembolso más días de gracia.',
				frequency: 'Frecuencia de pago',
				frequencies: {
					monthly: { label: 'Mensual', count: '{count} cuotas mensuales', countOne: '1 cuota mensual' },
					biweekly: { label: 'Catorcenal', count: '{count} cuotas catorcenales', countOne: '1 cuota catorcenal' },
					weekly: { label: 'Semanal', count: '{count} cuotas semanales', countOne: '1 cuota semanal' },
				},
				method: 'Tipo de cuota',
				methods: {
					french: {
						label: 'Sistema francés',
						description: 'El interés se calcula sobre el saldo, así que baja con cada pago.',
					},
					equal: {
						label: 'Partes iguales',
						description: 'El interés se calcula sobre el monto inicial y se divide igual entre las cuotas.',
					},
				},
				submit: 'Crear crédito',
				notice: 'Es una simulación con datos ficticios, no una oferta de crédito.',
				noScript: 'La demo necesita JavaScript para calcular el cronograma.',
			},
			preview: {
				title: 'Cuota',
				compare: {
					more: 'Con {method} pagarías {difference} más en total.',
					less: 'Con {method} pagarías {difference} menos en total.',
					same: 'Con {method} pagarías lo mismo en total.',
					french: 'el sistema francés',
					equal: 'partes iguales',
				},
			},
			result: {
				download: 'Descargar PDF',
				downloadError: 'No se pudo generar el PDF. Inténtalo otra vez.',
			},
			document: {
				title: 'Cronograma de pagos',
				client: 'Cliente',
				amount: 'Monto',
				method: 'Tipo de cuota',
				rate: 'Tasa de interés',
				rateValue: '{rate}\u00a0%',
				monthlyRate: 'Tasa mensual',
				payment: 'Cuota',
				installments: 'Plazo',
				disbursement: 'Desembolso',
				grace: 'Días de gracia',
				start: 'Fecha de inicio',
				interestTotal: 'Interés total',
				total: 'Total a pagar',
				totals: 'TOTAL',
				columns: ['N°', 'F. VENCIMIENTO', 'CAPITAL', 'INTERÉS', 'CUOTA', 'SALDO'],
				disclaimer: 'Demostración con datos ficticios, sin valor contractual.',
				pageLabel: 'Página {page} de {pages}',
				fileName: 'cronograma',
			},
			how: {
				title: 'Cómo se calcula',
				items: [
					{
						label: 'Sistema francés',
						value: 'Todas las cuotas son iguales. A cada una le toca la tasa dividida entre el número de cuotas, aplicada al saldo que queda. Por eso al inicio pagas más interés y al final más capital.',
					},
					{
						label: 'Partes iguales',
						value: 'El interés es el monto inicial por la tasa. Capital e interés se dividen entre el número de cuotas.',
					},
					{
						label: 'Tasa mensual',
						value: 'Es la tasa del crédito entre el número de cuotas, por las cuotas que caben en un mes. Son cuatro semanales, dos catorcenales o una mensual.',
					},
					{
						label: 'Días de gracia',
						value: 'Corren desde el desembolso y en esta demo no generan interés. Al terminar empieza el crédito, y la primera cuota vence un periodo después.',
					},
					{
						label: 'Redondeo',
						value: 'Cada importe se redondea al céntimo y la última cuota recoge la diferencia, para que el saldo termine en cero.',
					},
					{
						label: 'En un sistema real',
						value: [
							'Se suman tus reglas de mora, feriados, seguros o cuotas especiales, con permisos e historial. Lo cuento en ',
							{ label: 'Sistema de cobranzas y créditos', to: { service: 'loan-collections' } },
							'.',
						],
					},
				],
			},
			cta: {
				title: '¿Tus créditos tienen otras reglas?',
				copy: 'Cuéntame cómo calculas las cuotas hoy y qué documentos entregas a tus clientes.',
				action: 'Cuéntame cómo los manejas',
			},
		},
		privacy: {
			meta: {
				title: 'Política de privacidad | Josué Correa',
				description:
					'Qué datos recoge josuecorreaq.com, para qué los uso y cómo ejercer tus derechos. Sin cookies de seguimiento ni publicidad.',
			},
			label: 'Privacidad',
			title: 'Política de privacidad',
			lead: 'Qué datos recoge esta web, para qué y qué puedes hacer con ellos.',
			updated: 'Actualizada el',
			contactPrefix: 'Escríbeme a',
			sections: [
				{
					id: 'responsable',
					title: 'Responsable',
					paragraphs: [
						'Josué Correa Quispe, desarrollador de software en Piura, Perú, es el responsable de los datos personales que se recogen en este sitio.',
						'Para navegar por esta web no necesitas darme ningún dato personal. Solo los recibo si decides escribirme.',
					],
					points: [],
					contact: true,
				},
				{
					id: 'marco-legal',
					title: 'Marco legal',
					paragraphs: [
						'Esta política se rige por la Ley N.° 29733, Ley de Protección de Datos Personales del Perú, y su reglamento. En la práctica, eso significa que:',
					],
					points: [
						'Solo recojo los datos necesarios para responderte.',
						'Los uso únicamente para la finalidad por la que me los diste.',
						'Los conservo solo mientras hagan falta y los protejo con medidas técnicas razonables.',
						'Puedes ejercer tus derechos sobre ellos en cualquier momento y de forma gratuita.',
					],
					contact: false,
				},
				{
					id: 'formulario',
					title: 'Formulario de contacto',
					paragraphs: [
						'Si me escribes desde el formulario, recibo tu nombre, tu email y tu mensaje. Los uso solo para responderte y conversar sobre lo que me planteas, por ejemplo para preparar una cotización. No los uso para publicidad y no te suscribo a ningún boletín.',
						'Al enviar el formulario aceptas que trate esos datos con esa única finalidad. Te pido que sean verdaderos, para poder responderte; no hace falta que me des más información de la necesaria.',
						'Los conservo mientras dure la conversación y el tiempo razonable después para darle seguimiento. Cuando ya no son necesarios, los elimino. Puedes pedirme que los borre antes cuando quieras.',
					],
					points: [],
					contact: false,
				},
				{
					id: 'analitica',
					title: 'Analítica',
					paragraphs: [
						'Uso Cloudflare Web Analytics para saber cuántas visitas recibe el sitio y qué páginas se leen. No usa cookies, no guarda tu dirección IP y no te sigue entre sitios. Solo recoge datos agregados como estos:',
					],
					points: [
						'Página visitada y página desde la que llegaste.',
						'Navegador, sistema operativo y tipo de dispositivo.',
						'País aproximado.',
						'Tiempo de carga de la página.',
					],
					contact: false,
				},
				{
					id: 'cookies',
					title: 'Cookies y almacenamiento',
					paragraphs: [
						'Este sitio no usa cookies de seguimiento ni de publicidad.',
						'Tu navegador guarda en su almacenamiento local el tema (claro u oscuro) y el idioma que elegiste, para recordarlos en tu próxima visita. Esa información no sale de tu dispositivo y la puedes borrar limpiando los datos del sitio.',
					],
					points: [],
					contact: false,
				},
				{
					id: 'servidor',
					title: 'Servidor',
					paragraphs: [
						'Como cualquier web, el servidor que aloja este sitio registra datos técnicos de cada petición, como la dirección IP, la fecha y la página solicitada. Sirven para mantener el sitio seguro y detectar fallos, y se conservan por un tiempo limitado.',
					],
					points: [],
					contact: false,
				},
				{
					id: 'proveedores',
					title: 'Proveedores',
					paragraphs: [
						'No vendo, alquilo ni cedo tus datos. Para que la web funcione me apoyo en algunos proveedores, que solo los tratan para prestar su servicio:',
					],
					points: [
						'Cloudflare, para la analítica de visitas y para comprobar con Turnstile que el formulario lo envía una persona y no un bot.',
						'El proveedor de hosting donde se alojan la web y el servicio que recibe los mensajes.',
						'El proveedor de correo con el que recibo tu mensaje y te respondo.',
					],
					contact: false,
				},
				{
					id: 'transferencia',
					title: 'Fuera del Perú',
					paragraphs: [
						'Algunos de estos proveedores, como Cloudflare, tienen servidores fuera del Perú, por lo que tus datos pueden tratarse en otros países. Trabajo con proveedores que ofrecen un nivel de protección adecuado.',
						'Solo comunicaría tus datos a una autoridad si una ley o una orden judicial me lo exige.',
					],
					points: [],
					contact: false,
				},
				{
					id: 'seguridad',
					title: 'Seguridad',
					paragraphs: [
						'Toda la web funciona por HTTPS, con cabeceras de seguridad estrictas, verificación contra bots y límite de envíos en el formulario. Hago lo razonable para proteger tus datos, pero ninguna transmisión por internet es completamente segura.',
					],
					points: [],
					contact: false,
				},
				{
					id: 'enlaces',
					title: 'Enlaces a otros sitios',
					paragraphs: [
						'Esta web enlaza a sitios de terceros como GitHub, LinkedIn y X. Cuando los visitas, se aplican sus propias políticas de privacidad, no esta.',
					],
					points: [],
					contact: false,
				},
				{
					id: 'menores',
					title: 'Menores de edad',
					paragraphs: [
						'Esta web está dirigida a empresas y profesionales. Si me entero de que un menor de edad me envió sus datos sin autorización de sus padres o tutores, los elimino.',
					],
					points: [],
					contact: false,
				},
				{
					id: 'derechos',
					title: 'Tus derechos',
					paragraphs: [
						'Puedes pedirme acceder a tus datos, rectificarlos, cancelarlos, oponerte a su uso o revocar tu consentimiento (derechos ARCO). Es gratuito.',
						'Escríbeme con el asunto «Protección de datos personales», indica qué quieres hacer y los datos que me diste para poder ubicarlos. Si hace falta verificar que eres el titular, te lo pediré. Respondo dentro de los plazos que fija la ley.',
						'Si consideras que no atendí tu solicitud, puedes acudir a la Autoridad Nacional de Protección de Datos Personales o al Poder Judicial mediante un proceso de hábeas data.',
					],
					points: [],
					contact: true,
				},
				{
					id: 'cambios',
					title: 'Cambios',
					paragraphs: [
						'Si cambia algo de lo que se describe aquí, actualizaré esta página y la fecha que aparece arriba.',
					],
					points: [],
					contact: false,
				},
			],
		},
		errors: {
			notFound: {
				metaTitle: 'Página no encontrada | Josué Correa',
				title: 'Página no encontrada',
				description: 'La dirección que buscas no existe o cambió de lugar.',
				action: 'Volver al inicio',
				projects: 'Ver proyectos',
			},
		},
	},
	en: {
		meta: {
			title: 'Josue Correa | Backend Developer, Peru (Remote)',
			description:
				'Josue Correa Quispe, backend developer based in Piura, Peru. I turn manual processes into clear systems with Laravel, PHP and MySQL. On-site or remote.',
		},
		nav: {
			services: 'Services',
			projects: 'Projects',
			approach: 'Approach',
			trajectory: 'Experience',
			notes: 'Notes',
			contact: 'Contact',
			cv: 'CV',
			cvLabel: 'View CV',
			menu: 'Menu',
			mainLabel: 'Main navigation',
			languageLabel: 'Ver esta página en español',
			homeLabel: 'Josue Correa, home',
		},
		hero: {
			title: 'I turn manual processes into clear systems that grow',
			titleMark: 'without breaking',
			intro: 'I’m Josue Correa, a backend developer.',
			contactCta: 'Tell me about your project',
			projectsCta: 'View projects',
			profileAlt: 'Portrait of Josue Correa',
			facts: [
				{ label: 'Location', value: 'Piura, Peru', icon: 'location' },
				{ label: 'Availability', value: 'On-site or remote', icon: 'circle-check' },
			],
		},
		reasons: {
			title: 'Why work with me',
			items: [
				{ label: 'Direct contact', value: 'You talk to the person who builds your system, with no salespeople or intermediaries.' },
				{ label: 'Lending experience', value: 'I know loans, installments, payments and arrears from two real systems in production.' },
				{ label: 'You own the code', value: 'It belongs to your company, and you pay no per-user licenses.' },
			],
		},
		approach: {
			titleLead: 'The problem is rarely the technology.',
			titleRest: 'It’s that nobody knows which data is the right one.',
			changesLabel: 'What changes day to day',
			changes: [
				{
					from: 'From data scattered across spreadsheets, email and chat',
					to: 'to one system where every record has a date and an owner.',
				},
				{
					from: 'From a different version of the truth in each area',
					to: 'to a single source of data, with role-based permissions.',
				},
				{
					from: 'From asking who changed what',
					to: 'to a searchable history of every operation.',
				},
			],
			principlesLabel: 'How I build it',
			principles: [
				'Access enforced on the server',
				'Changes verified by tests',
				'Separation by domain',
				'Persistence kept out of the domain',
			],
			diagramLink: 'See the full architecture',
		},
		experience: {
			title: 'Experience',
			copy: 'From a first system in production to a platform that grows in phases.',
			currentLabel: 'Ongoing',
			items: [
				{
					year: '2026',
					range: 'January to now',
					current: true,
					role: 'Software Developer',
					organization: 'Financial-sector organization',
					project: 'End-to-End Credit Management Platform',
					highlights: [
						'Modular architecture across thirteen domains.',
						'Access control by user, role and branch.',
						'Phased migration backed by contract tests.',
					],
				},
				{
					year: '2025',
					range: 'April to December',
					current: false,
					role: 'Web Developer',
					organization: 'Financial-sector organization',
					project: 'Disbursement Management System',
					highlights: [
						'REST APIs with Laravel and a React frontend.',
						'Centralized, traceable operation with no local files.',
						'Incident support with the system in production.',
					],
				},
			],
		},
		cv: {
			modalTitle: 'Curriculum vitae',
			close: 'Close',
			loading: 'Loading the CV…',
			loadError: 'The CV could not be loaded. Check your connection and open it again.',
			name: 'Josue Andres Correa Quispe',
			role: 'Systems Engineer · Backend Developer',
			location: 'Piura, Peru',
			email: 'contacto@josuecorreaq.com',
			linkedin: 'linkedin.com/in/josuecorreaqu',
			github: 'github.com/josuecorreaq',
			summary:
				'Systems Engineer and web developer experienced in Laravel, React and MySQL. I build REST APIs and systems that automate processes, guarantee data consistency and keep applications maintainable as they grow.',
			sections: {
				experience: 'Experience',
				education: 'Education',
				skills: 'Technical skills',
				languages: 'Languages',
				competencies: 'Competencies',
			},
			experience: [
				{
					organization: 'Financial-sector organization',
					location: 'Piura, Peru',
					role: 'Software Developer',
					period: 'January 2026 to present',
					bullets: [
						'Building an end-to-end credit management platform with Laravel, React and MySQL, covering admissions, evaluations, credits and portfolio tracking.',
						'Designed the architecture as a modular monolith: thirteen domains migrating in phases to the Http, Application, Domain and Infrastructure layers, with boundaries guarded by architecture tests.',
						'Implemented authorization by user, role and branch, with evaluation that differs by client type.',
						'Sustain the phased migration with a contract test that freezes the public API routes, so restructuring a module never breaks the frontend.',
					],
				},
				{
					organization: 'Financial-sector organization',
					location: 'Piura, Peru',
					role: 'Web Developer',
					period: 'April to December 2025',
					bullets: [
						'Built a web system for loan, payment and financial reporting management, migrating manual operational processes to a centralized and traceable platform.',
						'Digitized the disbursement, payment-validation and installment-tracking flow, removing the dependency on local files and improving information access for cashiers, advisors, operators and administrators.',
						'Reduced manual steps in the payment-validation process by 50%, replacing internal notifications and manual updates with centralized records in the system.',
						'Developed REST APIs with Laravel and reusable React components for loans, payments, installments and financial reports.',
						'Structured backend and frontend modules applying separation of concerns, clean code and best practices, improving maintainability and scalability.',
						'Resolved incidents and business-logic requirements, prioritizing security, data consistency and operational continuity.',
					],
				},
			],
			education: [
				{
					institution: 'Universidad César Vallejo',
					location: 'Piura, Peru',
					degree: 'Professional degree in Systems Engineering',
					period: 'May 2026',
				},
				{
					institution: 'Universidad César Vallejo',
					location: 'Piura, Peru',
					degree: 'Bachelor in Systems Engineering',
					period: 'February 2026',
				},
			],
			educationNote: 'Studies completed between 2021 and 2025.',
			skills: [
				{ label: 'Languages', value: 'PHP' },
				{ label: 'Frameworks and libraries', value: 'Laravel, React, JavaScript, Tailwind CSS' },
				{ label: 'Databases', value: 'MySQL' },
				{ label: 'Tools and technologies', value: 'Docker, Git' },
				{
					label: 'Development practices',
					value: 'Clean code, separation of concerns, component reuse, maintainable architecture',
				},
			],
			languages: [
				{ label: 'Spanish', value: 'Native' },
				{ label: 'English', value: 'Intermediate' },
			],
			competencies: [
				'Teamwork',
				'Analysis and problem solving',
				'Stakeholder communication',
				'Adaptability',
				'Continuous improvement',
			],
		},
		projects: {
			title: 'Projects',
			copy: 'Two systems in production, and one of them keeps growing in phases.',
			labels: {
				architecture: 'Architecture',
				layers: 'layers',
				viewProject: 'View full project',
				inspectHint: 'Select a layer to see what it depends on.',
				dependsOn: 'Depends on',
				noDependencies: 'Depends on no other layer',
			},
			items: [
				{
					name: 'Financial Disbursement Management System',
					year: '2025',
					client: 'Financial sector',
					coreLayer: 2,
					objective: 'Centralize disbursements, payment validation, installments and financial reporting.',
					context: 'A financial operation supported by local files and manual checks, with information scattered across different roles.',
					solution: 'A web system that structures the operational flow, centralizes information and improves payment and disbursement traceability.',
					role: 'Web Developer',
					decision: 'Separated the API, business rules, interface and persistence responsibilities to reduce coupling and simplify maintenance.',
					metrics: [
						{ value: '−50%', label: 'Manual steps in payment validation', highlight: true },
						{ value: '147', label: 'REST endpoints in production' },
						{ value: '21', label: 'Automated test suites' },
					],
					evidence: [
						'147 REST endpoints behind a JWT session: loans, payments, installments, portfolio, arrears and rescheduling.',
						'21 unit and feature test suites over the critical rules: authentication, payments, arrears, portfolio, rescheduling and calculator.',
						'Manual payment-validation steps cut by 50%, measured against the previous process.',
						'Financial reports generated from system records instead of parallel spreadsheets.',
					],
					architecture: {
						version: 'Production',
						layers: [
							{
								name: 'HTTP / API',
								rule: 'Exposes the 147 REST endpoints behind a JWT session and hands each request to a use case, without making any business decision.',
								dependsOn: [1],
							},
							{
								name: 'Use cases',
								rule: 'Coordinates each operation end to end (disbursement, payment, installment, rescheduling) on top of the domain.',
								dependsOn: [2],
							},
							{
								name: 'Disbursements domain',
								rule: 'Models loans, payments, installments, portfolio and arrears: the core the rest of the system wraps around.',
								dependsOn: [3],
							},
							{
								name: 'Business rules',
								rule: 'Gathers the payment checks that used to be done by hand, so they are always applied the same way.',
								dependsOn: [4],
							},
							{
								name: 'Persistence and audit',
								rule: 'Stores every operation with its date and owner; financial reports are built from these records.',
								dependsOn: [],
							},
						],
					},
				},
				{
					name: 'End-to-End Credit Management Platform',
					year: '2026',
					client: 'Financial sector',
					coreLayer: 2,
					objective: 'Cover the full credit lifecycle, from admission and evaluation to credits and portfolio tracking, on a modular base that grows in phases.',
					context: 'Thirteen business domains with their own rules, evaluation that differs by client type, and access scoped by user, role and branch.',
					solution: 'A modular monolith: each domain is a module with its own layers, completed module by module, and every dependency between modules is declared in a test.',
					role: 'Full-stack development',
					decision: 'The Domain layer knows nothing about HTTP, the database, Auth or Eloquent. Between modules, the way in is each module’s Application layer, with its public Queries, Actions and DTOs; the exceptions, such as the authenticated user, are bounded by tests.',
					metrics: [
						{ value: '13', label: 'Modular business domains' },
						{ value: '115', label: 'Tests guarding the boundaries between modules', highlight: true },
						{ value: '3', label: 'Access scopes: user, role and branch' },
					],
					evidence: [
						'All 236 API routes frozen in a contract test that pins the method, URI, controller and middleware of each one.',
						'115 architecture tests: the credit-flow modules form no cycles and import no other module’s infrastructure, no raw query touches another module’s tables, and every new dependency between modules has to be declared.',
						'Authorization at three levels: JWT session, granular per-action permission and branch scope.',
						'Domain layer free of HTTP, DB, Auth and Eloquent; the Http layer neither persists data nor resolves services by hand.',
					],
					samples: [
						{
							label: 'Contract test excerpt',
							caption:
								'Each row pins the method, URI, controller and middleware. If a migration changes them, the test fails before the frontend does.',
							rows: [
								'// RouteContractTest.php',
								'',
								"['GET', 'api/v1/business-process',",
								'  BusinessProcessController@index,',
								"  ['jwt', 'permission:process.list']],",
								'',
								"['PATCH', 'api/v1/business-process/{id}',",
								'  BusinessProcessController@update,',
								"  ['jwt', 'permission:process.edit']],",
							],
						},
						{
							label: 'Architecture test excerpt',
							caption:
								'Module boundaries do not rely on discipline: 115 tests fail if an undeclared dependency between modules appears or a raw query touches another module’s tables.',
							rows: [
								'// ModuleDependencyBoundaryTest.php',
								'test_credit_flow_module_dependency_graph_is_acyclic',
								'test_cross_module_dependency_inventory_stays_fixed',
								'',
								'// ControllerHttpBoundaryTest.php',
								'test_http_layer_does_not_execute_unallowlisted_persistence_operations',
								'test_http_layer_does_not_use_the_service_locator',
								'',
								'// TableOwnershipBoundaryTest.php',
								'test_ninguna_consulta_cruda_toca_una_tabla_de_otro_owner',
								'test_la_lista_de_excepciones_sigue_vacia',
							],
						},
					],
					architecture: {
						version: 'Production, still evolving',
						layers: [
							{
								name: 'Http',
								detail: 'controllers and requests',
								rule: 'Validates input with requests and delegates to a use case, without persisting data or resolving services by hand.',
								dependsOn: [1],
							},
							{
								name: 'Application',
								detail: 'use cases: Actions and Queries',
								rule: 'Coordinates each use case and persists through Infrastructure. It is the way in for other modules, with its public Queries, Actions and DTOs.',
								dependsOn: [2, 3],
							},
							{
								name: 'Domain',
								detail: 'business rules',
								rule: 'No HTTP, DB, Auth or Eloquent: the other layers depend on it, never the other way around.',
								dependsOn: [],
							},
							{
								name: 'Infrastructure',
								detail: 'persistence and adapters',
								rule: 'Eloquent, optimized queries and adapters. It knows the domain; the domain does not know it.',
								dependsOn: [2],
							},
						],
					},
				},
			],
		},
		services: {
			meta: {
				title: 'Software Development Services in Peru | Josue Correa',
				description:
					'Software development for businesses in Peru and abroad. Custom systems, loan and collections software, Laravel APIs, and websites and landing pages. Remote, UTC−5.',
			},
			label: 'Services',
			teaser: 'Custom software development, with web systems, APIs and websites for businesses in Piura, across Peru and abroad.',
			teaserAction: 'See services',
			footerAll: 'All services',
			menuLabel: 'Show the services',
			breadcrumbLabel: 'Breadcrumb',
			breadcrumbHome: 'Home',
			projectLinkEyebrow: 'Need a system like this?',
			languageIndex: 'See the services in Spanish',
			hero: {
				title: 'Software development services in Peru and abroad',
				lead: 'I am Josue Correa, a backend developer in Piura, Peru. I build management systems, loan and collections software, APIs and websites for businesses in Piura, across Peru and abroad.',
				cta: 'Tell me about your project',
				facts: [
					{ label: 'Location', value: 'Piura, Peru', icon: 'location' },
					{ label: 'Work mode', value: 'On-site in Piura or remote', icon: 'circle-check' },
				],
			},
			offer: {
				title: 'What I do',
				items: [
					{
						id: 'custom-web-systems',
						service: 'custom-software',
						name: 'Custom software development',
						summary: 'Management applications built around your process, from day-to-day records to reports.',
						description:
							'A web system built for your process, replacing spreadsheets, email and scattered messages with one place where every record has a date and an owner.',
					},
					{
						id: 'loan-and-collections-software',
						service: 'loan-collections',
						name: 'Loan and collections software',
						summary: 'Applications, assessment, schedules, payments and arrears in one flow, with permissions by role and branch.',
						description:
							'Applications, assessment, schedules, payments and arrears in one flow, with permissions by role and branch. It is the kind of system I have built the most.',
					},
					{
						id: 'rest-apis-and-integrations',
						service: 'api-development',
						name: 'REST APIs and integrations',
						summary: 'APIs for your web frontend and to connect the systems your business already uses.',
						description:
							'REST APIs with Laravel for your web frontend and so the systems you already use pass data to each other, without copying it by hand.',
					},
					{
						id: 'websites-and-landing-pages',
						service: 'web-pages',
						name: 'Websites and landing pages',
						summary: 'Fast business websites and landing pages, with technical SEO and a form that reaches you.',
						description:
							'Custom business websites and landing pages, fast, with technical SEO and a contact form backed by its own API. Landing pages from US$160.',
					},
				],
			},
			process: {
				title: 'How I work',
				label: 'Process',
				stages: 'stages',
				caption: 'Every delivery is working software you review before moving on to the next stage.',
				steps: [
					{
						title: 'Initial conversation',
						description:
							'You walk me through how the process works today and what is failing. I understand the business first, then choose the technology.',
					},
					{
						title: 'Proposal with scope and stages',
						description:
							'I send you what will be built, in which stages and at what cost. The quote comes from the scope of the project to be built.',
					},
					{
						title: 'Built in deliveries',
						description: 'I work in stages, and at each delivery you review working software, not just a report.',
					},
					{
						title: 'Go-live',
						description: 'The system goes into production with an included warranty period to fix defects.',
					},
				],
			},
			reach: {
				title: 'Where I work',
				items: [
					{ label: 'Piura', value: 'On-site, with meetings at your company to understand the process up close.' },
					{ label: 'Rest of Peru', value: 'Remote, with video calls and online deliveries.' },
					{ label: 'Abroad', value: 'Remote, on Peru time (UTC−5), which overlaps with US business hours.' },
				],
			},
			evidence: {
				title: 'Systems I have built',
			},
			faq: {
				title: 'Frequently asked questions',
				items: [
					{
						question: 'How long does it take?',
						answer:
							'A small system takes one to two months. A complex system depends on the scope. The proposal sets stages with dates, and at each delivery you see the system working.',
					},
					{
						question: 'Do you work on-site or remotely?',
						answer: 'On-site in Piura. For the rest of Peru and abroad I work remotely, with video calls.',
					},
					{
						question: 'What happens after delivery?',
						answer:
							'Every project includes a warranty period to fix defects; its length is set in the proposal. Later improvements and support are agreed separately.',
					},
					{
						question: 'Which technologies do you use?',
						answer: 'Laravel, PHP and MySQL on the backend, and React for the web frontend. I use Git and Docker during development.',
					},
				],
			},
			cta: {
				title: 'Have a process that needs order?',
				copy: 'Tell me how it works today and what needs to change.',
				action: 'Get in touch',
			},
		},
		contact: {
			title: 'Let’s talk about your next project.',
			channelsLabel: 'Write to me or find me on',
			form: {
				name: 'Name',
				email: 'Email',
				message: 'Message',
				website: 'Website',
				namePlaceholder: 'Your name',
				nameRequired: 'Enter your name.',
				nameInvalid: 'Name must not contain numbers.',
				emailRequired: 'Enter your email so I can reply.',
				emailInvalid: 'Check the email. It should look like name@domain.com.',
				messageRequired: 'Tell me what you need.',
				messageShort: 'Add a little more detail, at least 10 characters.',
				emailPlaceholder: 'you@email.com',
				messagePlaceholder: 'Briefly tell me what you need to build or improve.',
				serviceOfInterest: 'Service of interest',
				submit: 'Send message',
				sending: 'Sending...',
				success: 'Message received. I will reply soon.',
				error: 'The message could not be sent. Try again or email me directly.',
				rateLimit: 'Too many attempts. Wait a few minutes before sending again.',
				turnstileRequired: 'Complete the verification before sending.',
				turnstileError: 'The verification expired or was not valid. Try again.',
				successTitle: 'Message sent',
				errorTitle: 'Message not sent',
				close: 'Close',
				consentPrefix: 'By sending, you accept the',
				consentLink: 'privacy policy',
			},
			email: 'Email',
			linkedin: 'LinkedIn',
			github: 'GitHub',
			x: 'X',
			open: 'Open',
		},
		footer: {
			blurb: 'Backend developer based in Piura, Peru. Custom web systems, APIs and process automation with Laravel, PHP and MySQL.',
			legalTitle: 'Legal',
			privacy: 'Privacy policy',
			socialLabel: 'Social',
			notesAll: 'All notes',
		},
		notes: {
			meta: {
				title: 'Notes on websites and business systems | Josue Correa',
				description:
					'Notes for business owners and developers, from real projects. Why a website matters, landing page or business website, Excel migration and Laravel backends.',
			},
			label: 'Notes',
			title: 'Notes',
			lead: 'What I learn building websites and systems for businesses, written for the people who use them and the people who code them.',
			empty: 'No notes published in English yet.',
			emptyAlternate: 'Read the notes in Spanish',
			published: 'Published',
			updated: 'Updated',
			minutesRead: 'min read',
			toc: 'In this note',
			relatedProject: 'Related case study',
			projectNotes: 'Notes on this project',
			feedTitle: 'Notes by Josue Correa',
			contact: 'Does your system have a similar problem?',
			contactCopy: 'Tell me about the workflow and the rules you need to solve, and let’s discuss how to approach it.',
			contactAction: 'Get in touch',
			languageIndex: 'Ver las notas en español',
			languageHome: 'Ir al sitio en español',
		},
		demo: {
			meta: {
				title: 'Payment Schedule Demo with PDF | Josue Correa',
				description:
					'Create a sample loan, choose level or evenly split installments and download its payment schedule as a PDF. A demo with made-up data.',
			},
			label: 'Schedule demo',
			title: 'Create a sample loan and download its schedule',
			lead: 'A small taste of what a lending system does. Change the figures, compare the two types of installment and take the PDF with you.',
			linkAction: 'Try the payment schedule demo',
			form: {
				title: 'New loan',
				client: 'Client',
				clientExample: 'Negocio y Servicios Josué Correa',
				clientHint: 'Use a made-up name. What you type never leaves your browser.',
				clientRequired: 'Enter a name for the schedule.',
				amount: 'Amount',
				amountRequired: 'Enter the loan amount.',
				amountInvalid: 'The amount goes from 500 to 500,000, with up to two decimals.',
				rate: 'Interest rate (%)',
				rateHint: 'For the whole term of the loan.',
				rateRequired: 'Enter the interest rate.',
				rateInvalid: 'The rate goes from 0 to 100%, with up to two decimals.',
				installments: 'Number of installments',
				installmentsRequired: 'Enter how many installments it has.',
				installmentsInvalid: 'It can have 1 to 60 installments, in whole numbers.',
				date: 'Disbursement date',
				dateRequired: 'Choose the disbursement date.',
				dateInvalid: 'Choose a date between 2020 and 2099.',
				grace: 'Grace days',
				graceRequired: 'Enter the grace days, or 0 if there are none.',
				graceInvalid: 'It can have 0 to 90 days, in whole numbers.',
				start: 'Start date',
				startHint: 'Disbursement plus grace days.',
				frequency: 'Payment frequency',
				frequencies: {
					monthly: { label: 'Monthly', count: '{count} monthly installments', countOne: '1 monthly installment' },
					biweekly: { label: 'Biweekly', count: '{count} biweekly installments', countOne: '1 biweekly installment' },
					weekly: { label: 'Weekly', count: '{count} weekly installments', countOne: '1 weekly installment' },
				},
				method: 'Type of installment',
				methods: {
					french: {
						label: 'French method',
						description: 'Interest is worked out on the balance, so it drops with every payment.',
					},
					equal: {
						label: 'Even split',
						description: 'Interest is worked out on the original amount and split evenly across the installments.',
					},
				},
				submit: 'Create loan',
				notice: 'This is a simulation with made-up data, not a loan offer.',
				noScript: 'The demo needs JavaScript to work out the schedule.',
			},
			preview: {
				title: 'Installment',
				compare: {
					more: 'With {method} you would pay {difference} more in total.',
					less: 'With {method} you would pay {difference} less in total.',
					same: 'With {method} you would pay the same in total.',
					french: 'the French method',
					equal: 'an even split',
				},
			},
			result: {
				download: 'Download PDF',
				downloadError: 'The PDF could not be created. Please try again.',
			},
			document: {
				title: 'Payment schedule',
				client: 'Client',
				amount: 'Amount',
				method: 'Installment type',
				rate: 'Interest rate',
				rateValue: '{rate}%',
				monthlyRate: 'Monthly rate',
				payment: 'Installment',
				installments: 'Term',
				disbursement: 'Disbursement',
				grace: 'Grace days',
				start: 'Start date',
				interestTotal: 'Total interest',
				total: 'Total to pay',
				totals: 'TOTAL',
				columns: ['NO.', 'DUE DATE', 'PRINCIPAL', 'INTEREST', 'INSTALLMENT', 'BALANCE'],
				disclaimer: 'Demonstration with made-up data, not a contract.',
				pageLabel: 'Page {page} of {pages}',
				fileName: 'payment-schedule',
			},
			how: {
				title: 'How it is worked out',
				items: [
					{
						label: 'French method',
						value: 'Every installment is the same. Each one takes the rate divided by the number of installments, applied to the balance left. That is why you pay more interest at first and more principal at the end.',
					},
					{
						label: 'Even split',
						value: 'Interest is the original amount times the rate. Principal and interest are divided by the number of installments.',
					},
					{
						label: 'Monthly rate',
						value: 'It is the loan rate divided by the number of installments, times the installments that fit in a month. That is four weekly, two biweekly or one monthly.',
					},
					{
						label: 'Grace days',
						value: 'They run from the disbursement and bear no interest in this demo. The loan starts when they end, and the first installment is due one period later.',
					},
					{
						label: 'Rounding',
						value: 'Every figure is rounded to the cent and the last installment takes the difference, so the balance ends at zero.',
					},
					{
						label: 'In a real system',
						value: [
							'Your own rules are added, such as late fees, holidays, insurance or special installments, with permissions and history. More in ',
							{ label: 'Loan and collections software', to: { service: 'loan-collections' } },
							'.',
						],
					},
				],
			},
			cta: {
				title: 'Do your loans follow other rules?',
				copy: 'Tell me how you work out installments today and which documents you give your clients.',
				action: 'Tell me how you handle them',
			},
		},
		privacy: {
			meta: {
				title: 'Privacy policy | Josue Correa',
				description:
					'What data josuecorreaq.com collects, what I use it for and how to exercise your rights. No tracking cookies and no advertising.',
			},
			label: 'Privacy',
			title: 'Privacy policy',
			lead: 'What data this site collects, why, and what you can do about it.',
			updated: 'Updated on',
			contactPrefix: 'Write to me at',
			sections: [
				{
					id: 'controller',
					title: 'Who is responsible',
					paragraphs: [
						'Josue Correa Quispe, a software developer based in Piura, Peru, is responsible for the personal data collected on this site.',
						'You do not need to give me any personal data to browse this site. I only receive it if you decide to write to me.',
					],
					points: [],
					contact: true,
				},
				{
					id: 'legal-framework',
					title: 'Legal framework',
					paragraphs: [
						'This policy is governed by Peru’s Personal Data Protection Law (Law No. 29733) and its regulations. In practice, that means:',
					],
					points: [
						'I only collect the data needed to reply to you.',
						'I use it solely for the purpose you gave it to me for.',
						'I keep it only as long as it is needed and protect it with reasonable technical measures.',
						'You can exercise your rights over it at any time, free of charge.',
					],
					contact: false,
				},
				{
					id: 'contact-form',
					title: 'Contact form',
					paragraphs: [
						'If you write to me through the form, I receive your name, your email and your message. I use them only to reply and to discuss what you raise, for example to prepare a quote. I do not use them for advertising or sign you up for any newsletter.',
						'By sending the form you agree that I process that data for that sole purpose. Please make sure it is accurate so I can reply; there is no need to share more than necessary.',
						'I keep it for as long as the conversation lasts and a reasonable time afterwards to follow up. Once it is no longer needed, I delete it. You can ask me to delete it sooner at any time.',
					],
					points: [],
					contact: false,
				},
				{
					id: 'analytics',
					title: 'Analytics',
					paragraphs: [
						'I use Cloudflare Web Analytics to see how many visits the site gets and which pages are read. It uses no cookies, does not store your IP address and does not follow you across sites. It only collects aggregate data such as:',
					],
					points: [
						'The page visited and the page you came from.',
						'Browser, operating system and device type.',
						'Approximate country.',
						'Page load time.',
					],
					contact: false,
				},
				{
					id: 'cookies',
					title: 'Cookies and storage',
					paragraphs: [
						'This site uses no tracking or advertising cookies.',
						'Your browser keeps the theme (light or dark) and the language you chose in its local storage, so they are remembered on your next visit. That information never leaves your device, and you can delete it by clearing the site data.',
					],
					points: [],
					contact: false,
				},
				{
					id: 'server',
					title: 'Server',
					paragraphs: [
						'Like any website, the server hosting this site logs technical data for each request, such as the IP address, the date and the page requested. They keep the site secure and help detect failures, and they are kept for a limited time.',
					],
					points: [],
					contact: false,
				},
				{
					id: 'providers',
					title: 'Service providers',
					paragraphs: [
						'I do not sell, rent or hand over your data. To run the site I rely on a few providers, who only process it to deliver their service:',
					],
					points: [
						'Cloudflare, for visit analytics and for checking with Turnstile that a person, not a bot, sends the form.',
						'The hosting provider where the site and the service that receives messages run.',
						'The email provider I use to receive your message and reply to you.',
					],
					contact: false,
				},
				{
					id: 'transfers',
					title: 'Outside Peru',
					paragraphs: [
						'Some of these providers, such as Cloudflare, have servers outside Peru, so your data may be processed in other countries. I work with providers that offer an adequate level of protection.',
						'I would only disclose your data to an authority if a law or a court order requires it.',
					],
					points: [],
					contact: false,
				},
				{
					id: 'security',
					title: 'Security',
					paragraphs: [
						'The whole site runs over HTTPS, with strict security headers, bot verification and a rate limit on the form. I do what is reasonable to protect your data, but no transmission over the internet is completely secure.',
					],
					points: [],
					contact: false,
				},
				{
					id: 'links',
					title: 'Links to other sites',
					paragraphs: [
						'This site links to third-party sites such as GitHub, LinkedIn and X. When you visit them, their own privacy policies apply, not this one.',
					],
					points: [],
					contact: false,
				},
				{
					id: 'minors',
					title: 'Minors',
					paragraphs: [
						'This site is aimed at businesses and professionals. If I learn that a minor sent me their data without their parents’ or guardians’ consent, I delete it.',
					],
					points: [],
					contact: false,
				},
				{
					id: 'rights',
					title: 'Your rights',
					paragraphs: [
						'You can ask me to access your data, correct it, have it deleted, object to its use or withdraw your consent. It is free of charge.',
						'Write to me with the subject “Personal data protection”, say what you want to do and include the data you gave me so I can find it. If I need to verify that you are the data owner, I will ask. I reply within the time limits set by law.',
						'If you feel your request was not handled, you can contact Peru’s National Personal Data Protection Authority or file a habeas data claim with the courts.',
					],
					points: [],
					contact: true,
				},
				{
					id: 'changes',
					title: 'Changes',
					paragraphs: [
						'If anything described here changes, I will update this page and the date shown at the top.',
					],
					points: [],
					contact: false,
				},
			],
		},
		errors: {
			notFound: {
				metaTitle: 'Page not found | Josue Correa',
				title: 'Page not found',
				description: 'The address you are looking for does not exist or has moved.',
				action: 'Back to home',
				projects: 'View projects',
			},
		},
	},
} as const;

export const useTranslations = (locale: Locale) => translations[locale];