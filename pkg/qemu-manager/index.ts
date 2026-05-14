import { importTypes } from '@rancher/auto-import';
import { IPlugin } from '@shell/core/types';

import extensionRouting from './routing/extension-routing';
import { init as initProduct } from './product';

// Init the package
export default function(plugin: IPlugin): void {
  // Auto-import model, detail, edit from the folders
  importTypes(plugin);

  // Provide plugin metadata from package.json
  plugin.metadata = require('./package.json');

  // Register product in the Rancher sidebar
  plugin.addProduct(initProduct);

  // Register Vue routes
  plugin.addRoutes(extensionRouting);
}
