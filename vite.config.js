import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
	plugins: [react()],
	server: {
		host: true, // exposes to 0.0.0.0
		allowedHosts: [
			"100.109.222.103",
			"gkugfk3"
			
		]
	},
	resolve: {
		alias: {
			'jsmediatags': 'jsmediatags/dist/jsmediatags.min.js'
		}
	}
})
