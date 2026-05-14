import type { RouteRecordRaw } from 'vue-router';

import Dashboard from '../pages/index.vue';
import VMList from '../pages/vms/index.vue';
import VMDetail from '../pages/vm/detail.vue';
import VMCreate from '../pages/vm/create.vue';

const PRODUCT_NAME = 'qemu-manager';
const BLANK_CLUSTER = '_';

const routes: RouteRecordRaw[] = [
  {
    name:      `${ PRODUCT_NAME }-c-cluster`,
    path:      `/${ PRODUCT_NAME }/c/:cluster`,
    component: { template: '<router-view />' },
    meta:      {
      product: PRODUCT_NAME,
      cluster: BLANK_CLUSTER,
      pkg:     PRODUCT_NAME,
    },
    children: [
      {
        name:      `${ PRODUCT_NAME }-c-cluster-dashboard`,
        path:      'dashboard',
        component: Dashboard,
        meta:      {
          product: PRODUCT_NAME,
          cluster: BLANK_CLUSTER,
          pkg:     PRODUCT_NAME,
        },
      },
      {
        name:      `${ PRODUCT_NAME }-c-cluster-vms`,
        path:      'vms',
        component: VMList,
        meta:      {
          product: PRODUCT_NAME,
          cluster: BLANK_CLUSTER,
          pkg:     PRODUCT_NAME,
        },
      },
      {
        name:      `${ PRODUCT_NAME }-c-cluster-vm-detail`,
        path:      'vm/:id',
        component: VMDetail,
        meta:      {
          product: PRODUCT_NAME,
          cluster: BLANK_CLUSTER,
          pkg:     PRODUCT_NAME,
        },
        props: true,
      },
      {
        name:      `${ PRODUCT_NAME }-c-cluster-vm-create`,
        path:      'vm/create',
        component: VMCreate,
        meta:      {
          product: PRODUCT_NAME,
          cluster: BLANK_CLUSTER,
          pkg:     PRODUCT_NAME,
        },
      },
    ],
  },
];

export default routes;
