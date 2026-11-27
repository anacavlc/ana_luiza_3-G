
import { useState } from 'react'
import { supabase } from '../supabase'
import { requisicaoAPI } from '../api'

function Login({ aoEntrar }) {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [cadastro, setCadastro] = useState(false)

  async function entrar(evento) {
    evento.preventDefault()

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password: senha
    })

    if (error) {
      alert('Erro ao entrar: ' + error.message)
      return
    }

    try {
      await requisicaoAPI('/materias')
      alert('Login realizado com sucesso!')
      aoEntrar()
    } catch (erro) {
      alert('Erro ao conectar com o backend: ' + erro.message)
    }
  }

  async function cadastrar(evento) {
    evento.preventDefault()

    const { error } = await supabase.auth.signUp({
      email,
      password: senha
    })

    if (error) {
      alert('Erro ao cadastrar: ' + error.message)
    } else {
      alert('Cadastro realizado! Confira seu e-mail para confirmar a conta.')
    }
  }

  return (
    <section>
      <h2>{cadastro ? 'Criar conta' : 'Entrar no portfólio'}</h2>

      <form onSubmit={cadastro ? cadastrar : entrar}>
        <input
          type="email"
          placeholder="Seu e-mail"
          value={email}
          onChange={(evento) => setEmail(evento.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Sua senha"
          value={senha}
          onChange={(evento) => setSenha(evento.target.value)}
          minLength={8}
          required
        />

        <button type="submit">
          {cadastro ? 'Cadastrar' : 'Entrar'}
        </button>
      </form>

      <p>
        {cadastro ? 'Já tem uma conta?' : 'Ainda não tem uma conta?'}
        <button
          type="button"
          onClick={() => setCadastro(!cadastro)}
        >
          {cadastro ? 'Entrar' : 'Criar conta'}
        </button>
      </p>
    </section>
  )
}

export default Login
