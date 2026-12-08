import { createApp } from './app';

const app = createApp();

export default {
  fetch(request, env, context) {
    return app.fetch(request, env, context);
  },
} satisfies ExportedHandler<WorkerBindings>;
