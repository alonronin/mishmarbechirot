import { getPayload } from 'payload'
import config from '@/payload.config'
import { RegisterForm } from './register-form'

export default async function RegisterPage() {
  const payload = await getPayload({ config: await config })

  const { docs: cities } = await payload.find({
    collection: 'cities',
    sort: 'name',
    limit: 0,
    locale: 'he',
  })

  const cityOptions = cities.map((city) => ({
    id: city.id,
    name: city.name,
  }))

  return <RegisterForm cities={cityOptions} />
}
