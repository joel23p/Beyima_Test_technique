<template>
  <DashboardLayout>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <!-- Stats Cards -->
      <div class="bg-white rounded-lg shadow p-6">
        <h3 class="text-gray-500 text-sm font-medium">Projets en cours</h3>
        <p class="text-3xl font-bold text-gray-900 mt-2">{{ stats.en_cours || 0 }}</p>
      </div>
      <div class="bg-white rounded-lg shadow p-6">
        <h3 class="text-gray-500 text-sm font-medium">Projets terminés</h3>
        <p class="text-3xl font-bold text-gray-900 mt-2">{{ stats.termine || 0 }}</p>
      </div>
      <div class="bg-white rounded-lg shadow p-6">
        <h3 class="text-gray-500 text-sm font-medium">Total Projets</h3>
        <p class="text-3xl font-bold text-gray-900 mt-2">{{ stats.total || 0 }}</p>
      </div>
    </div>

    <div class="bg-white rounded-lg shadow overflow-hidden">
      <div class="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
        <h3 class="text-lg font-medium text-gray-900">Activité Récente</h3>
        <router-link to="/projets" class="text-sm text-primary hover:text-indigo-800">Voir tout</router-link>
      </div>
      <div class="p-6">
        <div v-if="loading" class="text-center py-4 text-gray-500">Chargement...</div>
        <div v-else-if="!recentProjets.length" class="text-center py-4 text-gray-500">Aucune activité récente</div>
        <ul v-else class="divide-y divide-gray-200">
          <li v-for="projet in recentProjets" :key="projet._id" class="py-4">
            <div class="flex items-center space-x-4">
              <div class="flex-1 min-w-0">
                <p class="text-sm font-medium text-gray-900 truncate">
                  {{ projet.nom }}
                </p>
                <p class="text-sm text-gray-500 truncate">
                  {{ projet.description || 'Pas de description' }}
                </p>
              </div>
              <div>
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                  :class="{
                    'bg-green-100 text-green-800': projet.statut === 'termine',
                    'bg-yellow-100 text-yellow-800': projet.statut === 'en_cours',
                    'bg-gray-100 text-gray-800': projet.statut === 'en_attente',
                    'bg-red-100 text-red-800': projet.statut === 'annule'
                  }">
                  {{ formatStatut(projet.statut) }}
                </span>
              </div>
            </div>
          </li>
        </ul>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import DashboardLayout from '../components/DashboardLayout.vue'
import api from '../services/api'

const stats = ref({})
const recentProjets = ref([])
const loading = ref(true)

const fetchDashboardData = async () => {
  try {
    loading.value = true
    const [statsRes, projetsRes] = await Promise.all([
      api.get('/projets/stats'),
      api.get('/projets?limit=5')
    ])
    
    stats.value = {
      total: statsRes.data.total,
      ...statsRes.data.parStatut
    }
    recentProjets.value = projetsRes.data.slice(0, 5) // Garder les 5 derniers
  } catch (error) {
    console.error('Erreur chargement dashboard:', error)
  } finally {
    loading.value = false
  }
}

const formatStatut = (statut) => {
  const map = {
    'en_attente': 'En attente',
    'en_cours': 'En cours',
    'termine': 'Terminé',
    'annule': 'Annulé'
  }
  return map[statut] || statut
}

onMounted(() => {
  fetchDashboardData()
})
</script>
