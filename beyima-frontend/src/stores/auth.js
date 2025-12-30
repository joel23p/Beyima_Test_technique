import { defineStore } from 'pinia'
import api from '../services/api'

export const useAuthStore = defineStore('auth', {
    state: () => ({
        user: JSON.parse(localStorage.getItem('user')) || null,
        token: localStorage.getItem('token') || null,
        loading: false,
        error: null
    }),

    getters: {
        isAuthenticated: (state) => !!state.token
    },

    actions: {
        async login(email, password) {
            this.loading = true
            this.error = null
            try {
                const response = await api.post('/auth/login', { email, password })

                const { access_token, user } = response.data

                this.token = access_token
                this.user = user

                localStorage.setItem('token', access_token)
                localStorage.setItem('user', JSON.stringify(user))

                return true
            } catch (err) {
                this.error = err.response?.data?.message || 'Erreur de connexion'
                return false
            } finally {
                this.loading = false
            }
        },

        async register(userData) {
            this.loading = true
            this.error = null
            try {
                const response = await api.post('/auth/register', userData)

                const { access_token, user } = response.data

                this.token = access_token
                this.user = user

                localStorage.setItem('token', access_token)
                localStorage.setItem('user', JSON.stringify(user))

                return true
            } catch (err) {
                this.error = err.response?.data?.message || 'Erreur d\'inscription'
                return false
            } finally {
                this.loading = false
            }
        },

        logout() {
            this.token = null
            this.user = null
            localStorage.removeItem('token')
            localStorage.removeItem('user')
            // Redirection gérée par le composant ou le router
        }
    }
})
