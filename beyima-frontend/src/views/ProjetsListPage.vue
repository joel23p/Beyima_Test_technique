<template>
  <DashboardLayout>
    <div class="mb-6 flex justify-between items-center">
      <h2 class="text-xl font-bold text-gray-800">Liste des Projets</h2>
      <button @click="openModal()" class="px-4 py-2 bg-primary text-white rounded hover:bg-indigo-700 transition">
        + Nouveau Projet
      </button>
    </div>

    <!-- Filtres -->
    <div class="mb-6 bg-white p-4 rounded shadow-sm flex gap-4">
      <select v-model="filterStatut" @change="fetchProjets" class="border p-2 rounded w-48">
        <option value="">Tous les statuts</option>
        <option value="en_attente">En attente</option>
        <option value="en_cours">En cours</option>
        <option value="termine">Terminé</option>
        <option value="annule">Annulé</option>
      </select>
    </div>

    <!-- Liste -->
    <div v-if="loading" class="text-center py-10">
      <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-primary mx-auto"></div>
    </div>
    
    <div v-else-if="projets.length === 0" class="bg-white p-10 text-center rounded shadow">
      <p class="text-gray-500 mb-4">Aucun projet trouvé.</p>
      <button @click="openModal()" class="text-primary hover:underline">Créer votre premier projet</button>
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div v-for="projet in projets" :key="projet._id" 
           class="bg-white rounded-lg shadow hover:shadow-md transition p-6 border-l-4"
           :class="{
             'border-green-500': projet.statut === 'termine',
             'border-yellow-500': projet.statut === 'en_cours',
             'border-gray-300': projet.statut === 'en_attente',
             'border-red-500': projet.statut === 'annule'
           }">
        <div class="flex justify-between items-start mb-2">
          <h3 class="font-bold text-lg text-gray-900 truncate">{{ projet.nom }}</h3>
          <span class="text-xs px-2 py-1 rounded-full capitalize" 
                :class="{
                  'bg-green-100 text-green-800': projet.statut === 'termine',
                  'bg-yellow-100 text-yellow-800': projet.statut === 'en_cours',
                  'bg-gray-100 text-gray-800': projet.statut === 'en_attente',
                  'bg-red-100 text-red-800': projet.statut === 'annule'
                }">
            {{ formatStatut(projet.statut) }}
          </span>
        </div>
        <p class="text-gray-600 text-sm mb-4 line-clamp-2 h-10">{{ projet.description || 'Pas de description' }}</p>
        
        <div class="flex justify-between items-center text-sm text-gray-500 mt-4 pt-4 border-t">
          <span>Créé le {{ new Date(projet.createdAt).toLocaleDateString() }}</span>
          <div class="flex space-x-2">
            <button @click="openModal(projet)" class="text-indigo-600 hover:text-indigo-800">Éditer</button>
            <button @click="deleteProjet(projet._id)" class="text-red-600 hover:text-red-800">Supprimer</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Formulaire -->
    <div v-if="showModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div class="bg-white rounded-lg w-full max-w-md p-6">
        <h3 class="text-xl font-bold mb-4">{{ editingProjet ? 'Modifier le projet' : 'Nouveau projet' }}</h3>
        
        <form @submit.prevent="saveProjet" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700">Nom</label>
            <input v-model="form.nom" required class="mt-1 block w-full border border-gray-300 rounded-md p-2 shadow-sm focus:ring-primary focus:border-primary">
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700">Description</label>
            <textarea v-model="form.description" rows="3" class="mt-1 block w-full border border-gray-300 rounded-md p-2 shadow-sm focus:ring-primary focus:border-primary"></textarea>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700">Statut</label>
            <select v-model="form.statut" class="mt-1 block w-full border border-gray-300 rounded-md p-2 shadow-sm focus:ring-primary focus:border-primary">
              <option value="en_attente">En attente</option>
              <option value="en_cours">En cours</option>
              <option value="termine">Terminé</option>
              <option value="annule">Annulé</option>
            </select>
          </div>

          <div class="flex justify-end space-x-3 mt-6">
            <button type="button" @click="closeModal" class="px-4 py-2 text-gray-700 bg-gray-100 rounded hover:bg-gray-200">Annuler</button>
            <button type="submit" class="px-4 py-2 text-white bg-primary rounded hover:bg-indigo-700">Enregistrer</button>
          </div>
        </form>
      </div>
    </div>
  </DashboardLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import DashboardLayout from '../components/DashboardLayout.vue'
import api from '../services/api'

const projets = ref([])
const loading = ref(true)
const filterStatut = ref('')
const showModal = ref(false)
const editingProjet = ref(null)

const form = ref({
  nom: '',
  description: '',
  statut: 'en_attente'
})

const fetchProjets = async () => {
  loading.value = true
  try {
    const params = filterStatut.value ? { statut: filterStatut.value } : {}
    const response = await api.get('/projets', { params })
    projets.value = response.data
  } catch (error) {
    console.error('Erreur chargement projets:', error)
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

const openModal = (projet = null) => {
  if (projet) {
    editingProjet.value = projet
    form.value = { ...projet }
  } else {
    editingProjet.value = null
    form.value = { nom: '', description: '', statut: 'en_attente' }
  }
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  editingProjet.value = null
}

const saveProjet = async () => {
  try {
    if (editingProjet.value) {
      await api.patch(`/projets/${editingProjet.value._id}`, form.value)
    } else {
      await api.post('/projets', form.value)
    }
    await fetchProjets()
    closeModal()
  } catch (error) {
    console.error('Erreur sauvegarde:', error)
    alert('Une erreur est survenue')
  }
}

const deleteProjet = async (id) => {
  if (!confirm('Êtes-vous sûr de vouloir supprimer ce projet ?')) return
  try {
    await api.delete(`/projets/${id}`)
    await fetchProjets()
  } catch (error) {
    console.error('Erreur suppression:', error)
  }
}

onMounted(() => {
  fetchProjets()
})
</script>
