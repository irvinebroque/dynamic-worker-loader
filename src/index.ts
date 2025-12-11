import { WorkerEntrypoint, DurableObject } from 'cloudflare:workers';

const untrustedCode = `
						export default {
							async fetch(request, env, ctx) {
								const doStub = env.MY_DURABLE_OBJECT.getByName("some-id");
								const greeting = await doStub.sayHello();
								console.log(greeting);
								return new Response(greeting + " (sent from a dynamically loaded worker)");
							}
						};
					`

export class MyDurableObject extends DurableObject {
	constructor(ctx, env) {
		super(ctx, env);
	}
	
	sayHello() {
		return "hello"
	}
}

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
					DO_NAMESPACE: env.MY_DURABLE_OBJECT
				}
			};
		});

		const entrypoint = worker.getEntrypoint();
		return entrypoint.fetch(request, env, ctx);
	},
} satisfies ExportedHandler<Env>;
