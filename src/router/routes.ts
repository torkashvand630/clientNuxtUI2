import { type RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  // {
  //   path: '/user/:id',
  //   component: () => import('src/room/room.vue'),
  //   children: [{ path: 'room', component: () => import('src/room/room.vue') }],
  //   meta: { auth: 'not important' },
  // },

  {
    path: '/room/:id',
    component: () => import('src/room/basePage.vue'),
    meta: { auth: 'not important' },
  },
  {
    path: '/room/:id/:pid',
    component: () => import('src/room/basecPage2.vue'),
    meta: { auth: 'not important' },
  },

  {
    path: '/',
    component: () => import('src/room/basecPage2.vue'),

    meta: { auth: 'not important' },
  },





  // {
  //   path: '/:catchAll(.*)*',
  //   component: () => import('src/dash/page/ErrorNotFound.vue'),
  // },
];

export default routes;
