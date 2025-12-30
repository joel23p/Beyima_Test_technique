import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const routes = [
    {
        path: '/',
        redirect: '/dashboard'
    },
    {
        path: '/login',
        name: 'Login',
        component: () => import('../views/LoginPage.vue'),
        meta: { guest: true }
    },
    {
        path: '/dashboard',
        name: 'Dashboard',
        component: () => import('../views/DashboardPage.vue'),
        meta: { requiresAuth: true }
    },
    {
        path: '/projets',
        name: 'ProjetsList',
        component: () => import('../views/ProjetsListPage.vue'),
        meta: { requiresAuth: true }
    },
    {
        path: '/projets/:id',
        name: 'ProjetDetail',
        component: () => import('../views/ProjetDetailPage.vue'),
        meta: { requiresAuth: true }
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

// Navigation Guard
router.beforeEach((to, from, next) => {
    const authStore = useAuthStore()

    // Si la route nécessite l'auth et qu'on n'est pas connecté
    if (to.meta.requiresAuth && !authStore.isAuthenticated) {
        next('/login')
    }
    // Si on est connecté et qu'on essaie d'aller sur login
    else if (to.meta.guest && authStore.isAuthenticated) {
        next('/dashboard')
    }
    else {
        next()
    }
})

export default router
