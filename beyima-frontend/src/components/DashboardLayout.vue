<template>
  <div class="min-h-screen bg-gray-100 flex">
    <!-- Sidebar -->
    <aside class="w-64 bg-dark text-white hidden md:block">
      <div class="p-4 border-b border-gray-700">
        <h1 class="text-2xl font-bold text-primary">BEYIMA</h1>
        <p class="text-xs text-gray-400 mt-1">{{ user?.organisationNom || 'SaaS Platform' }}</p>
      </div>
      <nav class="mt-6">
        <router-link to="/dashboard" class="block py-2.5 px-4 rounded transition duration-200 hover:bg-gray-700" :class="{ 'bg-gray-700': $route.path === '/dashboard' }">
          Tableau de bord
        </router-link>
        <router-link to="/projets" class="block py-2.5 px-4 rounded transition duration-200 hover:bg-gray-700" :class="{ 'bg-gray-700': $route.path.startsWith('/projets') }">
          Projets
        </router-link>
        <a href="#" class="block py-2.5 px-4 rounded transition duration-200 hover:bg-gray-700 opacity-50 cursor-not-allowed">
          Utilisateurs
        </a>
        <a href="#" class="block py-2.5 px-4 rounded transition duration-200 hover:bg-gray-700 opacity-50 cursor-not-allowed">
          Paramètres
        </a>
      </nav>
    </aside>

    <!-- Content -->
    <div class="flex-1 flex flex-col">
      <!-- Header -->
      <header class="bg-white shadow-sm h-16 flex items-center justify-between px-6">
        <div class="md:hidden">Menu</div> <!-- Mobile placeholder -->
        <h2 class="text-xl font-semibold text-gray-800">{{ pageTitle }}</h2>
        <div class="flex items-center space-x-4">
          <span class="text-sm text-gray-600">{{ user?.prenom }} {{ user?.nom }}</span>
          <button @click="logout" class="text-sm text-red-600 hover:text-red-800">Déconnexion</button>
        </div>
      </header>

      <!-- Main -->
      <main class="flex-1 overflow-y-auto p-6">
        <slot></slot>
      </main>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const user = computed(() => authStore.user)

const pageTitle = computed(() => {
  if (route.path === '/dashboard') return 'Tableau de bord'
  if (route.path.startsWith('/projets')) return 'Gestion des Projets'
  return ''
})

const logout = () => {
  authStore.logout()
  router.push('/login')
}
</script>
