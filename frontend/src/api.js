
import { supabase } from './supabase'

const API_URL = 'http://localhost:3333'

export async function requisicaoAPI(url, opcoes = {}) {
  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token

  const resposta = await fetch(`${API_URL}${url}`, {
    ...opcoes,
    headers: {
      'Content-Type': 'application/json',
      ...opcoes.headers,
      ...(token && { Authorization: `Bearer ${token}` })
    }
  })

  const resultado = await resposta.json()

  if (!resposta.ok) {
    throw new Error(resultado.erro || resultado.mensagem || 'Erro na requisição.')
  }

  return resultado
}
