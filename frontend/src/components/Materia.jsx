
import { useState, useEffect } from 'react'
import { supabase } from '../supabase'
import { requisicaoAPI } from '../api'

function Materia({ nome, materiaId, modo = 'bimestral' }) {
  const [abertos, setAbertos] = useState({})
  const [conteudos, setConteudos] = useState([])
  const [imagens, setImagens] = useState([])
  const [links, setLinks] = useState([])
  const [usuario, setUsuario] = useState(null)
  const [editando, setEditando] = useState(null)
  const [texto, setTexto] = useState('')
  const [bimestreLink, setBimestreLink] = useState(null)
  const [adicionandoLink, setAdicionandoLink] = useState(false)
  const [tituloLink, setTituloLink] = useState('')
  const [urlLink, setUrlLink] = useState('')
  const [imagemAberta, setImagemAberta] = useState(null)

  const ehAnual = modo === 'anual'

  const secoesBimestrais = [
    'Fundamentos Teóricos',
    'Participação em Sala de Aula',
    'Projetos e Trabalhos Desenvolvidos'
  ]

  const secoesAnuais = [
    'Reflexão Crítica',
    'Conexões Interdisciplinares',
    'Aprendizados da Escola para a Vida'
  ]

  const secoes = ehAnual
    ? [...secoesBimestrais, ...secoesAnuais]
    : [...secoesBimestrais, ...secoesAnuais]

  useEffect(() => {
    buscarDados()

    supabase.auth.getUser().then(({ data }) => {
      setUsuario(data.user)
    })

    const { data } = supabase.auth.onAuthStateChange((evento, sessao) => {
      setUsuario(sessao?.user ?? null)
    })

    return () => data.subscription.unsubscribe()
  }, [materiaId])

  // BUSCAR CONTEÚDOS, IMAGENS E LINKS
  async function buscarDados() {
    try {
      const [dadosConteudos, dadosLinks, dadosImagens] = await Promise.all([
        requisicaoAPI(`/conteudos?materia_id=${materiaId}`),
        requisicaoAPI(`/links?materia_id=${materiaId}`),
        requisicaoAPI(`/imagens?materia_id=${materiaId}`)
      ])

      setConteudos(dadosConteudos)
      setLinks(dadosLinks)
      setImagens(dadosImagens)

    } catch (erro) {
      console.error('Erro ao buscar dados:', erro.message)
    }
  }

  function alternar(id) {
    setAbertos({ ...abertos, [id]: !abertos[id] })
  }

  function abrirCadastro(secao, bimestre = null) {
    setTexto('')
    setEditando({ secao, bimestre, id: null })
  }

  function abrirEdicao(conteudo) {
    setTexto(conteudo.conteudo)
    setEditando(conteudo)
  }

  // SALVAR CONTEÚDO
  async function salvarConteudo(evento) {
    evento.preventDefault()

    const dados = {
      conteudo: texto,
      materia_id: materiaId,
      secao: editando.secao,
      bimestre: ehAnual ? null : editando.bimestre
    }

    try {
      if (editando.id) {
        await requisicaoAPI(`/conteudos/${editando.id}`, {
          method: 'PUT',
          body: JSON.stringify({
            conteudo: texto
          })
        })
      } else {
        await requisicaoAPI('/conteudos', {
          method: 'POST',
          body: JSON.stringify(dados)
        })
      }

      setEditando(null)
      setTexto('')
      await buscarDados()

    } catch (erro) {
      alert('Erro ao salvar: ' + erro.message)
    }
  }

  // EXCLUIR CONTEÚDOS, LINKS OU OUTROS REGISTROS
  async function excluir(tabela, id, mensagem) {
    if (!window.confirm(mensagem)) return

    try {
      if (tabela === 'conteudos') {
        await requisicaoAPI(`/conteudos/${id}`, {
          method: 'DELETE'
        })

      } else if (tabela === 'links_projetos') {
        await requisicaoAPI(`/links/${id}`, {
          method: 'DELETE'
        })

      } else {
        const { error } = await supabase
          .from(tabela)
          .delete()
          .eq('id', id)

        if (error) {
          throw new Error(error.message)
        }
      }

      await buscarDados()

    } catch (erro) {
      alert('Erro ao excluir: ' + erro.message)
    }
  }

  // ADICIONAR IMAGENS
  async function adicionarImagens(evento, bimestre = null) {
    const arquivos = Array.from(evento.target.files || [])

    const periodo = ehAnual ? null : bimestre

    const atuais = imagens.filter(
      (img) => img.bimestre === periodo
    )

    if (arquivos.length > 3 - atuais.length) {
      alert(`Você só pode adicionar mais ${3 - atuais.length} imagem(ns).`)
      evento.target.value = ''
      return
    }

    for (const arquivo of arquivos) {
      if (!arquivo.type.startsWith('image/')) continue

      const pasta = ehAnual ? 'anual' : bimestre

      const caminho = `${materiaId}/${pasta}/${Date.now()}-${arquivo.name}`

      const { error } = await supabase.storage
        .from('projetos')
        .upload(caminho, arquivo)

      if (error) {
        alert('Erro ao enviar imagem: ' + error.message)
        continue
      }

      const { data } = supabase.storage
        .from('projetos')
        .getPublicUrl(caminho)

      try {
        await requisicaoAPI('/imagens', {
          method: 'POST',
          body: JSON.stringify({
            materia_id: materiaId,
            bimestre: periodo,
            url: data.publicUrl,
            caminho
          })
        })

      } catch (erro) {
        await supabase.storage
          .from('projetos')
          .remove([caminho])

        alert('Erro ao salvar imagem: ' + erro.message)
      }
    }

    evento.target.value = ''
    await buscarDados()
  }

  // EXCLUIR IMAGEM PELO BACKEND
  async function excluirImagem(imagem) {
    if (!window.confirm('Tem certeza que deseja excluir esta imagem?')) return

    try {
      await requisicaoAPI(`/imagens/${imagem.id}`, {
        method: 'DELETE'
      })

      await buscarDados()

    } catch (erro) {
      alert('Erro ao excluir: ' + erro.message)
    }
  }

  // SALVAR LINK
  async function salvarLink(evento) {
    evento.preventDefault()

    try {
      await requisicaoAPI('/links', {
        method: 'POST',
        body: JSON.stringify({
          materia_id: materiaId,
          bimestre: ehAnual ? null : bimestreLink,
          titulo: tituloLink,
          url: urlLink
        })
      })

      setAdicionandoLink(false)
      setBimestreLink(null)
      setTituloLink('')
      setUrlLink('')

      await buscarDados()

    } catch (erro) {
      alert('Erro ao salvar link: ' + erro.message)
    }
  }

  // MOSTRAR IMAGENS
  function mostrarImagens(bimestre = null) {
    const periodo = ehAnual ? null : bimestre

    const lista = imagens.filter(
      (img) => img.bimestre === periodo
    )

    return (
      <div className="galeria-projetos">
        <div className="lista-imagens">
          {lista.map((img) => (
            <div className="imagem-projeto" key={img.id}>
              <img
                src={img.url}
                alt="Projeto desenvolvido"
                onClick={() => setImagemAberta(img.url)}
                style={{ cursor: 'pointer' }}
              />

              {usuario && (
                <button onClick={() => excluirImagem(img)}>
                  Excluir imagem
                </button>
              )}
            </div>
          ))}
        </div>

        {usuario && lista.length < 3 && (
          <label className="botao-imagem">
            + Adicionar imagem

            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => adicionarImagens(e, bimestre)}
            />
          </label>
        )}

        <p>{lista.length}/3 imagens adicionadas</p>
      </div>
    )
  }

  // MOSTRAR LINKS
  function mostrarLinks(bimestre = null) {
    const periodo = ehAnual ? null : bimestre

    const lista = links.filter(
      (link) => link.bimestre === periodo
    )

    return (
      <div>
        <h4>Links dos projetos</h4>

        {lista.length ? lista.map((link) => (
          <div key={link.id}>
            <p>
              <a href={link.url} target="_blank" rel="noopener noreferrer">
                {link.titulo}
              </a>
            </p>

            {usuario && (
              <button
                onClick={() =>
                  excluir('links_projetos', link.id, 'Excluir este link?')
                }
              >
                Excluir link
              </button>
            )}
          </div>
        )) : <p>Nenhum link adicionado ainda.</p>}

        {usuario && (
          adicionandoLink && bimestreLink === periodo ? (
            <form className="form-link" onSubmit={salvarLink}>
              <input
                type="text"
                placeholder="Nome do projeto"
                value={tituloLink}
                onChange={(e) => setTituloLink(e.target.value)}
                required
              />

              <input
                type="url"
                placeholder="https://..."
                value={urlLink}
                onChange={(e) => setUrlLink(e.target.value)}
                required
              />

              <button type="submit">Salvar link</button>

              <button
                type="button"
                onClick={() => {
                  setAdicionandoLink(false)
                  setBimestreLink(null)
                }}
              >
                Cancelar
              </button>
            </form>
          ) : (
            <button
              onClick={() => {
                setTituloLink('')
                setUrlLink('')
                setBimestreLink(periodo)
                setAdicionandoLink(true)
              }}
            >
              + Adicionar link
            </button>
          )
        )}
      </div>
    )
  }

  // MOSTRAR CONTEÚDOS
  function mostrarConteudo(secao, bimestre = null) {
    const periodo = ehAnual ? null : bimestre

    const conteudo = conteudos.find(
      (item) => item.secao === secao && item.bimestre === periodo
    )

    if (
      editando?.secao === secao &&
      editando?.bimestre === periodo
    ) {
      return (
        <form className="form-conteudo" onSubmit={salvarConteudo}>
          <textarea
            rows={4}
            placeholder="Digite o conteúdo aqui..."
            value={texto}
            onChange={(e) => {
              setTexto(e.target.value)
              e.target.style.height = 'auto'
              e.target.style.height = e.target.scrollHeight + 'px'
            }}
            required
          />

          <div className="botoes-conteudo">
            <button type="submit">Salvar</button>

            <button type="button" onClick={() => setEditando(null)}>
              Cancelar
            </button>
          </div>
        </form>
      )
    }

    return (
      <div className="conteudo-salvo">
        <p>
          {conteudo
            ? conteudo.conteudo
            : 'Este conteúdo ainda não foi cadastrado.'}
        </p>

        {usuario && (
          <div className="acoes-conteudo">
            {conteudo ? (
              <>
                <button onClick={() => abrirEdicao(conteudo)}>
                  Editar
                </button>

                <button
                  onClick={() =>
                    excluir('conteudos', conteudo.id, 'Excluir este conteúdo?')
                  }
                >
                  Excluir
                </button>
              </>
            ) : (
              <button onClick={() => abrirCadastro(secao, periodo)}>
                + Adicionar conteúdo
              </button>
            )}
          </div>
        )}

        {secao === 'Projetos e Trabalhos Desenvolvidos' && (
          <>
            {mostrarImagens(periodo)}
            {mostrarLinks(periodo)}
          </>
        )}
      </div>
    )
  }

  return (
    <section>
      <h2>{nome}</h2>

      {secoes.map((secao) => (
        <div className="bloco" key={secao}>
          <h3 onClick={() => alternar(secao)}>
            {secao}
            <span>{abertos[secao] ? '⌃' : '⌄'}</span>
          </h3>

          {abertos[secao] && (
            !ehAnual && secoesBimestrais.includes(secao) ? (
              <div className="bimestres-vertical">
                {[1, 2, 3, 4].map((numero) => {
                  const id = secao + numero

                  return (
                    <div className="item-bimestre" key={numero}>
                      <h4 onClick={() => alternar(id)}>
                        {numero}º Bimestre
                        <span>{abertos[id] ? '⌃' : '⌄'}</span>
                      </h4>

                      {abertos[id] && mostrarConteudo(secao, numero)}
                    </div>
                  )
                })}
              </div>
            ) : (
              mostrarConteudo(secao)
            )
          )}
        </div>
      ))}

      {imagemAberta && (
        <div
          onClick={() => setImagemAberta(null)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundColor: 'rgba(0, 0, 0, 0.85)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 9999,
            cursor: 'pointer'
          }}
        >
          <button
            onClick={() => setImagemAberta(null)}
            style={{
              position: 'absolute',
              top: '20px',
              right: '25px',
              fontSize: '28px',
              background: 'none',
              color: 'white',
              border: 'none',
              cursor: 'pointer'
            }}
          >
            ×
          </button>

          <img
            src={imagemAberta}
            alt="Imagem ampliada do projeto"
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '90%',
              maxHeight: '85%',
              objectFit: 'contain'
            }}
          />
        </div>
      )}
    </section>
  )
}

export default Materia
