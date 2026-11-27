
import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import Inicio from '../components/Inicio'

describe('Início', () => {
  it('mostra as informações da página inicial', () => {
    render(<Inicio />)

    expect(screen.getByText('Bem-vindo ao meu portfólio!')).toBeInTheDocument()
    expect(screen.getByText(/Sou Ana Luiza Cavalcante/)).toBeInTheDocument()
    expect(screen.getByAltText('Minha foto')).toHaveAttribute('src', '/minha-foto.jpg')
    expect(screen.getByText('Quem sou eu?')).toBeInTheDocument()
  })
})
