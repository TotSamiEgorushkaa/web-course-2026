import { ApiClient } from './model/api.js';
import { SettingsStore } from './model/settings.js';
import { UI } from './view/ui.js';
import { AppController } from './controller/AppController.js';

const controller = new AppController({
  api: new ApiClient(),
  settings: new SettingsStore(() => window.localStorage),
  ui: new UI(document)
});

controller.init();
