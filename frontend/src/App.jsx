
import './App.css'
import Inicio from './components/Inicio'
import Sesi from './components/Sesi'
import Senai from './components/Senai'
import Login from './components/Login'
import { supabase } from './supabase'
import { useState, useEffect } from 'react'

function App() {
  const [pagina, setPagina] = useState(
    () => sessionStorage.getItem('pagina') || 'inicio'
  )

  const [usuario, setUsuario] = useState(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUsuario(data.session?.user ?? null)
    })

    const { data } = supabase.auth.onAuthStateChange((evento, sessao) => {
      setUsuario(sessao?.user ?? null)

      if (evento === 'SIGNED_OUT') {
        setPagina('inicio')
      }
    })

    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    sessionStorage.setItem('pagina', pagina)
  }, [pagina])

  async function sair() {
    await supabase.auth.signOut()
  }

  return (
    <div>
      <header>
        <h1>Portfólio SESI/SENAI</h1>

        <nav>
          <button onClick={() => setPagina('inicio')}>Início</button>
          <button onClick={() => setPagina('sesi')}>SESI</button>
          <button onClick={() => setPagina('senai')}>SENAI</button>

          {usuario ? (
            <button onClick={sair}>Sair</button>
          ) : (
            <button onClick={() => setPagina('login')}>Entrar</button>
          )}
        </nav>
      </header>

      <main>
        {pagina === 'inicio' && <Inicio />}
        {pagina === 'sesi' && <Sesi />}
        {pagina === 'senai' && <Senai />}
        {pagina === 'login' && (
          <Login aoEntrar={() => setPagina('inicio')} />
        )}
      </main>
    </div>
  )
}

export default App
