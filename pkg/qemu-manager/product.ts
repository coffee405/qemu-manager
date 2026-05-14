import { IPlugin } from '@shell/core/types';

// Store type-map DSL is used to configure products, resource types, and navigation
import { DSL } from '@shell/store/type-map';

export const PRODUCT_NAME = 'qemu-manager';
export const BLANK_CLUSTER = '_';

export function init($plugin: IPlugin, store: any) {
  const {
    product,
    basicType,
    configureType,
    headers,
    virtualType,
    mapGroup,
    weightType,
  } = DSL(store, PRODUCT_NAME);

  // Register the product in the Rancher sidebar
  product({
    icon:                  'vm',
    inStore:               'management',
    weight:                100,
    showClusterSwitcher:   false,
    showNamespaceFilter:   false,
    to:                    {
      name:   `${ PRODUCT_NAME }-c-cluster-dashboard`,
      path:   `/${ PRODUCT_NAME }/c/:cluster/dashboard`,
      params: {
        product: PRODUCT_NAME,
        cluster: BLANK_CLUSTER,
        pkg:     PRODUCT_NAME,
      },
    },
  });

  // Register virtual types for navigation entries (not backed by K8s CRDs)
  virtualType({
    label:      'Dashboard',
    group:      'Overview',
    namespaced: false,
    name:       `${ PRODUCT_NAME }-dashboard`,
    weight:     10,
    route:      {
      name:   `${ PRODUCT_NAME }-c-cluster-dashboard`,
      params: {
        product: PRODUCT_NAME,
        cluster: BLANK_CLUSTER,
      },
    },
  });

  virtualType({
    label:      'Virtual Machines',
    group:      'Overview',
    namespaced: false,
    name:       `${ PRODUCT_NAME }-vms`,
    weight:     20,
    route:      {
      name:   `${ PRODUCT_NAME }-c-cluster-vms`,
      params: {
        product: PRODUCT_NAME,
        cluster: BLANK_CLUSTER,
      },
    },
  });

  // Map group labels
  mapGroup('Overview', 'QEMU Manager');
}
