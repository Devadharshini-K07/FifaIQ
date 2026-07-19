import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  'https://jvzlgcgcddauagbwblyg.supabase.co',
  'sb_publishable_U2vUt23GLwsUlpj6uxfIIw_NxLAT-xW'
)

async function createAccounts() {
  console.log('Creating Volunteer Account...')
  let res = await supabase.auth.signUp({
    email: 'volunteer@gmail.com',
    password: '123456',
    options: {
      data: {
        role: 'volunteer',
        language_preference: 'en',
      }
    }
  })
  console.log('Volunteer:', res.data, res.error)

  console.log('Creating Manager Account...')
  let res2 = await supabase.auth.signUp({
    email: 'manager@gmail.com',
    password: '123456',
    options: {
      data: {
        role: 'manager',
        language_preference: 'en',
      }
    }
  })
  console.log('Manager:', res2.data, res2.error)
}

createAccounts()
