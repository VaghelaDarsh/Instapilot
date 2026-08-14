import 'dotenv/config'
import mongoose from 'mongoose'
import bcrypt from 'bcrypt'

const email = 'demo@instapilot.ai'
const password = 'Demo@12345'

const main = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error('Missing MONGO_URI in server/.env')
  }

  const passwordHash = await bcrypt.hash(password, 12)
  await mongoose.connect(process.env.MONGO_URI)

  const users = mongoose.connection.collection('users')
  await users.updateOne(
    { email },
    {
      $set: {
        fullName: 'Demo Owner',
        companyName: 'Demo Co',
        email,
        passwordHash,
        role: 'owner',
        twoFactorEnabled: false,
        createdAt: new Date(),
      },
    },
    { upsert: true },
  )

  console.log('Demo user ready')
  console.log(`Email: ${email}`)
  console.log(`Password: ${password}`)

  await mongoose.disconnect()
}

main().catch(async (error) => {
  console.error(error.message)
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect()
  }
  process.exit(1)
})
