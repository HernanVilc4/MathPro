import { defineConfig, devices } from '@playwright/test'

// Se ejecuta contra una instalación con datos de demostración: crea usuarios y contenido con el prefijo «e2e».
export default defineConfig({
  testDir: './pruebas',
  timeout: 90_000,
  expect: { timeout: 10_000 },
  workers: 1,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: process.env.MATHPRO_URL ?? 'http://localhost:8080',
    locale: 'es-PE',
    timezoneId: 'America/Lima',
    trace: 'retain-on-failure',
    contextOptions: { reducedMotion: 'reduce' },
  },
  projects: [
    { name: 'preparar', testMatch: /preparar\.ts/ },
    { name: 'escritorio', use: { ...devices['Desktop Chrome'] }, dependencies: ['preparar'], testIgnore: /preparar\.ts/ },
    { name: 'celular', use: { ...devices['Pixel 7'] }, dependencies: ['preparar'], testMatch: /(interfaz|juego)\.spec\.ts/ },
  ],
})
