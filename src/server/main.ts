import { networkInterfaces } from 'node:os'
import { ALL_NETWORK_HOSTS, BUILD_DIRECTORY, LOCAL_HOST, PORT } from './config/constants.ts'
import { createTemporarySessionSecret } from './config/environment.ts'
import { createHttpServer } from './http/createHttpServer.ts'
import { createCredentialRepository } from './modules/credentials/credentialRepository.ts'
import { connectDataStore } from './storage/connectDataStore.ts'
import { errorMessage } from './utils/errors.ts'

function listNetworkAddresses() {
  return Object.values(networkInterfaces())
    .flatMap((addresses) => addresses ?? [])
    .filter(({ family, internal }) => family === 'IPv4' && !internal)
    .map(({ address }) => address)
}

async function start() {
  const isSharedOnWifi = process.argv.includes('--wifi')
  const store = connectDataStore()
  const credentials = await createCredentialRepository(store).findAll()
  if (credentials.length === 0) throw new Error('There are no logins yet. Run: npm run credentials')

  const server = createHttpServer({
    store,
    publicDirectory: BUILD_DIRECTORY,
    sessionSecret: createTemporarySessionSecret(),
  })
  server.listen(PORT, isSharedOnWifi ? ALL_NETWORK_HOSTS : LOCAL_HOST, () => {
    console.log(`On this computer: http://localhost:${PORT}`)
    if (!isSharedOnWifi) return
    for (const address of listNetworkAddresses()) console.log(`On the same Wi-Fi: http://${address}:${PORT}`)
  })
}

start().catch((error) => {
  console.error(errorMessage(error))
  process.exitCode = 1
})
