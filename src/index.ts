const untrustedCode = `
						import { DurableObject } from 'cloudflare:workers';
						export default {
							async fetch(request, env, ctx) {
								const stub = await env.MY_DURABLE_OBJECT.getByName("some-name");
								const greeting = await stub.sayHello();
								console.log(greeting);
								return new Response(greeting + " (sent from a dynamically loaded worker)");
							}
						};

						export class MyDurableObject extends DurableObject {
							constructor(ctx, env) {
								super(ctx, env);
							}

							sayHello() {
								return "hello"
							}
						}

					`

export default {
	async fetch(request, env, ctx): Promise<Response> {		
		const worker = env.LOADER.get('some-id-you-define', () => {
			return {
				compatibilityDate: "2025-06-01", 
				mainModule: "index.js",
				modules: {
					"index.js": untrustedCode
				},
				env: {
					MY_DURABLE_OBJECT: env.MY_DURABLE_OBJECT // This obviously doesn't make sense, the DO class isn't declared so how would it work
				}
			};
		});

		const entrypoint = worker.getEntrypoint();
		return entrypoint.fetch(request, env, ctx);
	},
} satisfies ExportedHandler<Env>;
