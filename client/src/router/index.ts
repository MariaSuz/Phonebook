import { createRouter, createWebHistory } from 'vue-router';
import Documents from '@/pages/Documents.vue';
import TechSites from '@/pages/TechSites.vue';
import PhoneBookList from '@/pages/PhoneBookList.vue';
import Login from '@/pages/Login.vue';
import Settings from '@/pages/Settings.vue';
import Profile from '@/pages/Profile.vue';
import AuditLog from '@/pages/AuditLog.vue';
import Announcements from '@/pages/Announcements.vue';
import NotFound from '@/pages/NotFound.vue';
import { isTokenExpired } from '@/logic/utils/tokenUtils';
import { getStoredUser, getToken } from '@/logic/utils/authStorage';
import { ROLE_ADMIN } from '@/logic/constants/roles';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'main',
      component: PhoneBookList,
      meta: { requiresAuth: false },
    },
    {
      path: '/documents',
      name: 'documents',
      component: Documents,
      meta: { requiresAuth: false },
    },
    {
      path: '/tech-sites',
      name: 'techSites',
      component: TechSites,
      meta: { requiresAuth: false, requiresAdmin: true },
    },
    {
      path: '/login',
      name: 'login',
      component: Login,
      meta: { requiresAuth: false },
    },
    {
      path: '/profile',
      name: 'profile',
      component: Profile,
      meta: { requiresAuth: true },
    },
    {
      path: '/settings',
      name: 'settings',
      component: Settings,
      meta: { requiresAuth: true, requiresAdmin: true },
    },
    {
      path: '/announcements',
      name: 'announcements',
      component: Announcements,
      meta: { requiresAuth: true },
    },
    {
      path: '/audit',
      name: 'audit',
      component: AuditLog,
      meta: { requiresAuth: true, requiresAdmin: true },
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'notFound',
      component: NotFound,
      meta: { requiresAuth: false },
    },
  ],
});


router.beforeEach((to) => {
  const token = getToken();
  const isValid = !!token && !isTokenExpired(token);

  if (to.meta.requiresAuth && !isValid) {
    return { name: 'login', query: { redirect: to.fullPath } };
  }
  if (to.meta.requiresAdmin && getStoredUser()?.roleId !== ROLE_ADMIN) {
    return { name: 'main' };
  }
  if (to.name === 'login' && isValid) {
    return { name: 'main' };
  }
});

export default router;
